"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createMission,
  roundToken,
  totalScore,
  missionMaxScore,
  missionLabel,
  isObservatory,
  transition,
  type Event,
  type Mission,
} from "@outlier/game-engine";
import { answerContext, questionById } from "@outlier/question-engine";
import { validateAnswer } from "@outlier/answer-validator";
import {
  freshPlayer,
  loadPlayer,
  recordMission,
  savePlayer,
  type Player,
} from "../lib/storage";
import { Mark } from "./Planet";
import LaunchControl from "./LaunchControl";
import MissionConsole from "./MissionConsole";
import ExpeditionReport from "./ExpeditionReport";
import { exportPlaytest, type PlaytestMode } from "../lib/playtest";
import {
  AtlasView,
  CodexView,
  HistoryView,
  SettingsView,
} from "./KnowledgeViews";

type Screen = "home" | "mission" | "atlas" | "codex" | "history" | "settings";

export default function FlightApp() {
  const [player, setPlayer] = useState<Player | null>(null);
  const playerRef = useRef<Player | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [storageError, setStorageError] = useState("");
  const [memoryOnly, setMemoryOnly] = useState(false);
  const memory = useRef(false);
  const pending = useRef<Player | null>(null);
  const blocked = useRef(false);
  const [now, setNow] = useState(0);
  const [report, setReport] = useState<Mission | null>(null);
  const [share, setShare] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const [stale, setStale] = useState(false);
  const [offline, setOffline] = useState(false);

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
          blocked.current = true;
          setStorageError(e.message);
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

  const mission = player?.mission;
  const dispatch = useCallback(
    async (event: Event) => {
      const p = playerRef.current;
      if (!p?.mission || lock.current || blocked.current) return;
      const next = transition(p.mission, event);
      if (next === p.mission) return;
      if (await commit(recordMission(p, next))) {
        setAnswer("");
        setNotice("");
      }
    },
    [commit],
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
    if (screen === "mission" && mission?.phase === "active")
      input.current?.focus();
    else heading.current?.focus();
  }, [screen, mission?.phase, mission?.index]);

  async function updateSettings(settings: Player["settings"]) {
    const p = playerRef.current;
    if (!p || lock.current || blocked.current) return;
    const next = { ...p, settings };
    // Preferences acknowledge the input immediately; gameplay stays transactional.
    setPlayer(next);
    if (!(await commit(next))) setPlayer(p);
  }
  async function launch(mode: Mission["mode"] = "explore") {
    const p = playerRef.current;
    if (!p) return;
    const m = createMission(
      crypto.randomUUID(),
      Date.now(),
      p.settings.untimed,
      p.exposed,
      mode,
    );
    if (await commit({ ...p, mission: m })) {
      setScreen("mission");
      setAnswer("");
      setNotice("");
      setReport(null);
      setShare("");
    }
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
    setScreen(next);
    setNotice("");
    setShare("");
    setReport(null);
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
  function exportPlaytestData() {
    try {
      downloadJson(exportPlaytest(), "quasarity-playtest.json");
    } catch {
      setNotice("Could not read local playtest observations.");
    }
  }
  async function copyReport(m: Mission) {
    const text = `QUASARITY · ${totalScore(m)}/${missionMaxScore(m)} · ${m.results.filter((r) => r.verdict === "valid").length}/7 discoveries · ${missionLabel(m)}. ${isObservatory(m) ? "Practice points" : "Estimated rarity"} · local unverified score.`;
    setShare(text);
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Flight report copied.");
    } catch {
      setNotice("Select and copy the report below.");
    }
  }
  const discoveryCount = Object.keys(player?.discoveries ?? {}).length;
  const score = mission ? totalScore(mission) : 0;
  const activeReport =
    report ??
    (screen === "mission" && mission?.phase === "complete" ? mission : null);
  const current = mission
    ? questionById(mission.questionIds[mission.index], mission.contentVersion)
    : null;
  const latest = mission?.results.at(-1);
  const seconds =
    mission?.deadline !== null && mission?.deadline !== undefined
      ? Math.max(0, Math.ceil((mission.deadline - now) / 1000))
      : null;
  const hasFlight = mission && mission.phase !== "complete";
  const disabled = busy || !!storageError || stale;

  return (
    <div
      className={`app-shell ${player?.settings.reducedMotion ? "reduce-motion" : ""}`}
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
              ["history", "Flight Log"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => go(id)}
              aria-current={screen === id ? "page" : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          className="settings-button"
          onClick={() => go("settings")}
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
            You’re offline. This loaded expedition can continue. Offline
            relaunch is not supported in this milestone.
          </p>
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
        {!player && !storageError && (
          <div className="loading" role="status">
            <Mark />
            <p>ESTABLISHING CONTACT</p>
          </div>
        )}
        {player && screen === "home" && (
          <LaunchControl
            player={player}
            hasFlight={!!hasFlight}
            disabled={disabled}
            launch={() => launch()}
            practice={() => launch("practice")}
            go={go}
            updateSettings={updateSettings}
            discoveredCount={discoveryCount}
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
            mission={activeReport}
            heading={heading}
            disabled={disabled}
            hasFlight={!!hasFlight}
            launch={() => launch()}
            go={go}
            copyReport={copyReport}
            share={share}
          />
        )}
        {player && screen === "atlas" && (
          <AtlasView player={player} heading={heading} />
        )}
        {player && screen === "codex" && (
          <CodexView
            player={player}
            heading={heading}
            go={go}
            hasFlight={!!hasFlight}
          />
        )}
        {player && screen === "history" && !report && (
          <HistoryView
            player={player}
            heading={heading}
            go={go}
            hasFlight={!!hasFlight}
            onReport={(m) => {
              setReport(m);
              setShare("");
              setNotice("");
            }}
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
          />
        )}
        {notice && screen !== "mission" && (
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
