"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createMission,
  createChallengeMission,
  dailyPlan,
  dailyDefinition,
  DAILY_START,
  utcDay,
  createWormhole,
  decodeWormhole,
  encodeWormhole,
  wormholeId,
  verifyChallengePlan,
  type Wormhole,
  roundToken,
  totalScore,
  missionMaxScore,
  parseMission,
  isObservatory,
  transition,
  type Event,
  type Mission,
  type ShipId,
} from "@outlier/game-engine";
import {
  answerContext,
  hasContent,
  questionById,
} from "@outlier/question-engine";
import { validateAnswer } from "@outlier/answer-validator";
import {
  freshPlayer,
  loadPlayer,
  recordMission,
  savePlayer,
  type Player,
} from "../lib/storage";
import { Mark } from "./Planet";
import {
  careerTotals,
  rarityDistribution,
  roundRarity,
  shipUnlocked,
} from "@outlier/career-engine";
import { destination } from "@outlier/scoring-engine";
import DiscoveryCodex from "./DiscoveryCodex";
import { Hangar, KnowledgeProfile, VoyagerAtlas } from "./CareerViews";
import { ContentUnavailable, ensureContent } from "../lib/content";
import { FlightAudio } from "../lib/flightAudio";
import LaunchControl from "./LaunchControl";
import MissionConsole from "./MissionConsole";
import ExpeditionReport from "./ExpeditionReport";
import { DailyArchive, WormholeView } from "./ChallengeViews";
import { challengeInput, shareText } from "../lib/sharing";
import { useOffline } from "../lib/offline";
import { ImportControls, OfflineControls } from "./DataControls";
import { exportPlaytest, type PlaytestMode } from "../lib/playtest";
import { HistoryView, SettingsView } from "./KnowledgeViews";

type Screen =
  | "home"
  | "mission"
  | "atlas"
  | "codex"
  | "history"
  | "settings"
  | "hangar"
  | "profile"
  | "daily"
  | "wormhole";

export default function FlightApp() {
  const [player, setPlayer] = useState<Player | null>(null);
  const playerRef = useRef<Player | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [contentError, setContentError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [memoryOnly, setMemoryOnly] = useState(false);
  const memory = useRef(false);
  const pending = useRef<Player | null>(null);
  const blocked = useRef(false);
  const [now, setNow] = useState(0);
  const [report, setReport] = useState<Mission | null>(null);
  const [share, setShare] = useState("");
  const [wormhole, setWormhole] = useState<Wormhole | null>(null);
  const [challengeMessage, setChallengeMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const [audio] = useState(() => new FlightAudio());
  const [stale, setStale] = useState(false);
  const [offline, setOffline] = useState(false);
  const offlineApp = useOffline();

  const adopt = useCallback((p: Player) => {
    playerRef.current = p;
    setPlayer(p);
  }, []);
  const commit = useCallback(
    async (p: Player, reset = false) => {
      if (lock.current || (blocked.current && !reset)) return false;
      lock.current = true;
      setBusy(true);
      try {
        const next = memory.current ? p : await savePlayer(p, reset);
        adopt(next);
        if (!memory.current) channel.current?.postMessage("changed");
        return true;
      } catch (error) {
        blocked.current = true;
        pending.current = p;
        setStorageError(
          error instanceof Error ? error.message : "Device storage failed.",
        );
        return false;
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [adopt],
  );

  const [playtestMode, setPlaytestMode] = useState<PlaytestMode>(null);

  useEffect(() => {
    let active = true;
    loadPlayer()
      .then((p) => {
        if (active) {
          setNow(Date.now());
          adopt(p);
          const requested = new URLSearchParams(location.search).get(
            "playtest",
          );
          setPlaytestMode(
            requested === "calibration"
              ? requested
              : requested === "1"
                ? "feedback"
                : null,
          );
        }
      })
      .catch((e) => {
        if (active) {
          if (e instanceof ContentUnavailable) setContentError(e.message);
          else {
            blocked.current = true;
            setStorageError(e.message);
          }
        }
      });
    const interval = setInterval(() => setNow(Date.now()), 250);
    const updateNetwork = () => setOffline(!navigator.onLine);
    updateNetwork();
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    if ("BroadcastChannel" in window) {
      channel.current = new BroadcastChannel("outlier-flight");
      channel.current.onmessage = () => {
        blocked.current = true;
        setStale(true);
      };
    }
    return () => {
      active = false;
      clearInterval(interval);
      channel.current?.close();
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
    };
  }, [adopt]);

  useEffect(() => () => audio.close(), [audio]);
  useEffect(() => {
    const receive = () => {
      if (!location.hash.startsWith("#wormhole=")) return;
      setScreen("wormhole");
      acceptWormhole(location.hash.slice("#wormhole=".length));
    };
    queueMicrotask(receive);
    window.addEventListener("hashchange", receive);
    return () => window.removeEventListener("hashchange", receive);
  }, []);

  const mission = player?.mission;
  const dispatch = useCallback(
    async (event: Event) => {
      const p = playerRef.current;
      if (
        !p?.mission ||
        !hasContent(p.mission.contentVersion) ||
        lock.current ||
        blocked.current
      )
        return;
      const next = transition(p.mission, event);
      if (next === p.mission) return;
      if (p.settings.sound && event.type !== "tick") audio.prepare();
      const saved = recordMission(p, next);
      if (await commit(saved)) {
        setAnswer("");
        setNotice("");
        if (p.settings.sound) {
          if (event.type === "start") audio.play("launch");
          else if (next.phase === "complete") {
            audio.play("finish");
            if (
              Object.keys(saved.career.patches).length >
                Object.keys(p.career.patches).length ||
              Object.keys(saved.career.unlockedShips).length >
                Object.keys(p.career.unlockedShips).length
            )
              audio.play("award", 0.3);
          } else if (event.type === "submit") {
            const result = next.results.at(-1);
            const tier = result && roundRarity(next, result);
            audio.play("submit");
            if (result?.verdict === "valid")
              audio.play(
                tier === "Quasar"
                  ? "quasar"
                  : tier === "Rare" || tier === "Epic" || tier === "Legendary"
                    ? "rare"
                    : "common",
                0.07,
              );
          }
        }
      }
    },
    [audio, commit],
  );

  useEffect(() => {
    if (
      mission?.phase === "active" &&
      mission.deadline !== null &&
      now >= mission.deadline
    )
      void dispatch({ type: "tick", at: now, token: roundToken(mission) });
  }, [mission, now, dispatch]);
  useEffect(() => {
    // Let the skip link receive the first Tab on the static landing page.
    if (screen === "home" && !playerRef.current) return;
    if (screen === "mission" && mission?.phase === "active")
      input.current?.focus();
    else heading.current?.focus();
  }, [screen, mission?.phase, mission?.index, report?.id]);

  async function updateSettings(settings: Player["settings"]) {
    const p = playerRef.current;
    if (!p || lock.current || blocked.current) return;
    if (settings.sound && !p.settings.sound) audio.prepare();
    const next = { ...p, settings };
    // Preferences acknowledge the input immediately; gameplay stays transactional.
    setPlayer(next);
    if (!(await commit(next))) setPlayer(p);
    else if (!settings.sound && p.settings.sound) audio.close();
  }
  async function selectShip(ship: ShipId) {
    const p = playerRef.current;
    if (!p || !shipUnlocked(p.career, ship) || ship === p.selectedShip) return;
    if (await commit({ ...p, selectedShip: ship }))
      setNotice("Spacecraft assigned for your next expedition.");
  }

  async function startFlight(mission: Mission) {
    const p = playerRef.current;
    if (
      !p ||
      offlineApp.applying ||
      (p.mission && p.mission.phase !== "complete")
    )
      return;
    if (
      await commit({ ...p, mission: { ...mission, shipId: p.selectedShip } })
    ) {
      setScreen("mission");
      setAnswer("");
      setNotice("");
      setReport(null);
      setShare("");
      if (location.hash.startsWith("#wormhole="))
        history.replaceState(null, "", location.pathname + location.search);
    }
  }
  async function launch(mode: Mission["mode"] = "explore") {
    const p = playerRef.current;
    if (p)
      await startFlight(
        createMission(
          crypto.randomUUID(),
          Date.now(),
          p.settings.untimed,
          p.exposed,
          mode,
        ),
      );
  }
  async function launchDaily(day: string) {
    const p = playerRef.current;
    if (!p || day > utcDay(Date.now())) return;
    try {
      const definition = dailyDefinition(day);
      await ensureContent(definition.content);
      await startFlight(
        createChallengeMission(
          crypto.randomUUID(),
          Date.now(),
          dailyPlan(day),
          {
            kind: "daily",
            day,
            id: definition.id,
            replay: !!playerRef.current?.daily[day],
          },
        ),
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Daily Expedition is unavailable.",
      );
    }
  }
  function acceptWormhole(input: string) {
    try {
      const challenge = decodeWormhole(challengeInput(input));
      setWormhole(challenge);
      setChallengeMessage("");
    } catch (error) {
      setWormhole(null);
      setChallengeMessage(
        error instanceof Error
          ? error.message
          : "This Wormhole could not be opened.",
      );
    }
  }
  async function launchWormhole(challenge: Wormhole) {
    try {
      await ensureContent(challenge.plan.content);
      const plan = verifyChallengePlan(challenge.plan);
      await startFlight(
        createChallengeMission(crypto.randomUUID(), Date.now(), plan, {
          kind: "wormhole",
          id: wormholeId(plan),
          reference: challenge.reference,
        }),
      );
      setChallengeMessage("");
    } catch (error) {
      setChallengeMessage(
        error instanceof Error
          ? error.message
          : "This Wormhole could not be loaded.",
      );
      setNotice(
        error instanceof Error
          ? error.message
          : "This Wormhole could not be loaded.",
      );
    }
  }
  function replay(mission: Mission) {
    if (mission.challenge?.kind === "daily")
      void launchDaily(mission.challenge.day);
    if (mission.challenge?.kind === "wormhole")
      void launchWormhole({
        plan: createWormhole(mission).plan,
        reference: mission.challenge.reference,
      });
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!mission || busy || blocked.current) return;
    const q = questionById(
      mission.questionIds[mission.index],
      mission.contentVersion,
    );
    const v = validateAnswer(answer, q, answerContext(mission.contentVersion));
    if (mission.deadline === null || Date.now() < mission.deadline) {
      if (!answer.trim()) {
        setNotice("Enter an answer or pass this question.");
        return;
      }
      if (v.verdict === "ambiguous") {
        setNotice(v.reason);
        input.current?.focus();
        return;
      }
    }
    await dispatch({
      type: "submit",
      answer,
      at: Date.now(),
      token: roundToken(mission),
    });
  }
  function go(next: Screen) {
    const saved = playerRef.current;
    if (
      next === "mission" &&
      saved?.mission &&
      !hasContent(saved.mission.contentVersion)
    ) {
      const flight = saved.mission;
      void openHistoricalFlight(flight, false);
      return;
    }
    if (next === "codex" && saved) {
      const versions = new Set(
        Object.values(saved.discoveries).map((record) => record.contentVersion),
      );
      if ([...versions].some((version) => !hasContent(version))) {
        void Promise.allSettled([...versions].map(ensureContent)).then(
          (results) => {
            setScreen("codex");
            setReport(null);
            setNotice(
              results.some((result) => result.status === "rejected")
                ? "Some original discovery sources are unavailable. Reconnect and reopen the Codex to load them."
                : "",
            );
          },
        );
        return;
      }
    }
    setScreen(next);
    setNotice("");
    setShare("");
    setReport(null);
  }
  async function openHistoricalFlight(flight: Mission, asReport: boolean) {
    try {
      await ensureContent(flight.contentVersion);
      parseMission(flight);
      setScreen(asReport ? "history" : "mission");
      setReport(asReport ? flight : null);
      setNotice("");
      setShare("");
    } catch (error) {
      setNotice(
        error instanceof ContentUnavailable
          ? error.message
          : "The original flight could not be validated.",
      );
    }
  }
  function downloadJson(data: unknown, name: string) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportData() {
    if (player) downloadJson(player, "quasarity-flight-data.json");
  }
  async function replacePlayer(imported: Player, expectedRevision: number) {
    const p = playerRef.current;
    if (
      !p ||
      expectedRevision !== p.revision ||
      lock.current ||
      blocked.current ||
      offlineApp.applying
    )
      throw new Error(
        "Local progress changed while reviewing the import. Reopen the file and try again.",
      );
    lock.current = true;
    setBusy(true);
    try {
      const saved = await savePlayer({
        ...imported,
        revision: expectedRevision,
      });
      adopt(saved);
      channel.current?.postMessage("changed");
      if (!saved.settings.sound) audio.close();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function exportPlaytestData() {
    try {
      downloadJson(exportPlaytest(), "quasarity-playtest.json");
    } catch {
      setNotice("Could not read local playtest observations.");
    }
  }
  async function copyReport(m: Mission, clipboard = false) {
    const points = totalScore(m);
    const correct = m.results.filter(
      (round) => round.verdict === "valid",
    ).length;
    const rarity = Object.entries(rarityDistribution(m))
      .map(([tier, count]) => `${count} ${tier}`)
      .join(" · ");
    const summary = isObservatory(m)
      ? "Observatory practice"
      : destination(points).name;
    const challenge = m.mode === "explore" ? createWormhole(m) : null;
    const url = challenge
      ? `${location.origin}${location.pathname}#wormhole=${encodeWormhole(challenge)}`
      : "";
    const identity =
      m.challenge?.id ?? (challenge ? wormholeId(challenge.plan) : "");
    const report = [
      `QUASARITY · ${points}/${missionMaxScore(m)} · ${correct}/7 correct · ${summary}`,
      rarity && `Estimated rarity: ${rarity}`,
      identity,
      url,
    ]
      .filter(Boolean)
      .join("\n");
    const text = clipboard && url ? url : report;
    setShare(text);
    setNotice(await shareText(text, clipboard));
  }
  const career = useMemo(
    () => (player ? careerTotals(player.career, player.history) : null),
    [player],
  );
  const score = mission ? totalScore(mission) : 0;
  const activeReport =
    report ??
    (screen === "mission" && mission?.phase === "complete" ? mission : null);
  const current =
    mission && hasContent(mission.contentVersion)
      ? questionById(mission.questionIds[mission.index], mission.contentVersion)
      : null;
  const latest = mission?.results.at(-1);
  const seconds =
    mission?.deadline !== null && mission?.deadline !== undefined
      ? Math.max(0, Math.ceil((mission.deadline - now) / 1000))
      : null;
  const hasFlight = mission && mission.phase !== "complete";
  const day = now ? utcDay(now) : null;
  const today = day && day >= DAILY_START ? day : null;
  const disabled = busy || !!storageError || stale || offlineApp.applying;

  return (
    <div
      className={`app-shell voyager-shell ${player?.settings.reducedMotion ? "reduce-motion" : ""}`}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a
          href="#"
          className="wordmark"
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
          aria-label="QUASARITY Launch Control"
        >
          <Mark />
          <span>QUASARITY</span>
        </a>
        <nav aria-label="Flight navigation">
          {(
            [
              ["home", "Launch Control"],
              ["atlas", "Star Atlas"],
              ["codex", "Discovery Codex"],
              ["hangar", "Hangar"],
              ["profile", "Knowledge profile"],
              ["history", "Flight Log"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => go(id)}
              disabled={!player}
              aria-current={screen === id ? "page" : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          className="settings-button"
          onClick={() => go("settings")}
          disabled={!player}
          aria-label="Settings"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 17h16M8 4v6m8 4v6" />
          </svg>
        </button>
      </header>
      <main id="main">
        {offline && (
          <p className="network-status">
            You’re offline. Previously prepared application and content files
            remain available.
          </p>
        )}
        {offlineApp.waiting && (
          <div role="status" className="storage-alert">
            <strong>Application update available.</strong>
            <p>
              {hasFlight
                ? "Finish the current expedition before applying the update."
                : "The new application is downloaded and ready to apply."}
            </p>
            {offlineApp.message && <p>{offlineApp.message}</p>}
            <button
              disabled={disabled || !!hasFlight || !player || memoryOnly}
              onClick={() => void offlineApp.apply()}
            >
              {offlineApp.applying ? "Applying update…" : "Apply update"}
            </button>
          </div>
        )}
        {stale && (
          <div role="alert" className="storage-alert">
            <strong>Flight data changed in another tab.</strong>
            <p>Reload to use the most recent saved progress.</p>
            <button onClick={() => location.reload()}>
              Reload flight data
            </button>
          </div>
        )}
        {contentError && (
          <div role="alert" className="storage-alert">
            <strong>Flight data is unavailable.</strong>
            <p>{contentError}</p>
            <button onClick={() => location.reload()}>
              Retry loading flight data
            </button>
          </div>
        )}
        {storageError && (
          <div role="alert" className="storage-alert">
            <strong>Device storage needs attention.</strong>
            <p>{storageError}</p>
            <div className="button-row">
              <button
                onClick={() => {
                  memory.current = true;
                  setMemoryOnly(true);
                  blocked.current = false;
                  adopt(pending.current ?? playerRef.current ?? freshPlayer());
                  setStorageError("");
                }}
              >
                Continue without saving
              </button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Erase saved QUASARITY data on this device and start fresh?",
                    )
                  )
                    void commit(freshPlayer(), true).then((ok) => {
                      if (ok) {
                        blocked.current = false;
                        setStorageError("");
                        go("home");
                      }
                    });
                }}
              >
                Reset device data
              </button>
            </div>
          </div>
        )}
        {memoryOnly && (
          <p className="network-status">
            Memory-only flight. Export your data before closing this tab.
          </p>
        )}
        {!player && !storageError && !contentError && (
          <p className="sr-only" role="status">
            Loading flight data.
          </p>
        )}
        {screen === "home" && (
          <LaunchControl
            player={player}
            hasFlight={!!hasFlight}
            disabled={disabled || !player}
            launch={() => launch()}
            practice={() => launch("practice")}
            daily={() => {
              if (today) void launchDaily(today);
            }}
            today={today}
            dailyDone={!!(today && player?.daily[today])}
            offlineReady={offlineApp.state === "ready"}
            go={go}
            updateSettings={updateSettings}
            career={career}
            heading={heading}
          />
        )}
        {player && screen === "mission" && !mission && (
          <section className="interior">
            <p className="eyebrow">AWAITING DEPARTURE</p>
            <h1 ref={heading} tabIndex={-1}>
              Your next horizon.
            </h1>
            <button
              className="primary"
              onClick={() => launch()}
              disabled={disabled}
            >
              Launch expedition ↗
            </button>
          </section>
        )}
        {player &&
          screen === "mission" &&
          mission &&
          current &&
          !activeReport && (
            <MissionConsole
              mission={mission}
              current={current}
              latest={latest}
              disabled={disabled}
              heading={heading}
              input={input}
              answer={answer}
              notice={notice}
              seconds={seconds}
              score={score}
              go={go}
              dispatch={dispatch}
              submit={submit}
              setAnswer={setAnswer}
              setNotice={setNotice}
              playtestMode={playtestMode}
            />
          )}
        {player && activeReport && (
          <ExpeditionReport
            player={player}
            mission={activeReport}
            heading={heading}
            disabled={disabled}
            hasFlight={!!hasFlight}
            launch={() => launch()}
            go={go}
            copyReport={copyReport}
            replay={replay}
            share={share}
          />
        )}
        {player && career && screen === "atlas" && (
          <VoyagerAtlas
            player={player}
            career={career}
            heading={heading}
            onHistory={() => go("history")}
          />
        )}
        {player && career && screen === "codex" && (
          <DiscoveryCodex
            player={player}
            career={career}
            heading={heading}
            go={go}
            hasFlight={!!hasFlight}
          />
        )}
        {player && career && screen === "hangar" && (
          <Hangar
            player={player}
            career={career}
            heading={heading}
            disabled={disabled}
            select={(ship) => void selectShip(ship)}
          />
        )}
        {player && career && screen === "profile" && (
          <KnowledgeProfile player={player} career={career} heading={heading} />
        )}
        {player && screen === "history" && !report && (
          <HistoryView
            player={player}
            heading={heading}
            go={go}
            hasFlight={!!hasFlight}
            onReport={(m) => {
              void openHistoricalFlight(m, true);
            }}
          />
        )}
        {player && screen === "daily" && day && (
          <DailyArchive
            heading={heading}
            today={day}
            player={player}
            disabled={disabled || !!hasFlight}
            launch={(date) => void launchDaily(date)}
          />
        )}
        {player && screen === "wormhole" && (
          <WormholeView
            heading={heading}
            challenge={wormhole}
            message={challengeMessage}
            disabled={disabled || !!hasFlight}
            open={acceptWormhole}
            launch={(challenge) => void launchWormhole(challenge)}
          />
        )}
        {player && screen === "settings" && (
          <SettingsView
            player={player}
            heading={heading}
            disabled={disabled}
            hasFlight={!!hasFlight}
            updateSettings={updateSettings}
            exportData={exportData}
            exportObservations={playtestMode ? exportPlaytestData : undefined}
            commit={commit}
            setNotice={setNotice}
            extraSettings={
              <>
                <ImportControls
                  revision={player.revision}
                  disabled={disabled}
                  replace={replacePlayer}
                />
                <OfflineControls offline={offlineApp} />
              </>
            }
          />
        )}
        {notice && (screen !== "mission" || activeReport) && (
          <p role="status" className="global-notice">
            {notice}
          </p>
        )}
      </main>
      <footer className="site-footer">
        <div>
          <Mark />
          <span>THINK DIFFERENTLY. GO FURTHER.</span>
        </div>
        <span>FREE TO EXPLORE. ALWAYS.</span>
        <a href="/data-attribution.html">DATA &amp; SOURCES ↗</a>
      </footer>
    </div>
  );
}
