import { useState, type Ref } from "react";
import type { Player } from "../lib/storage";
import { freshPlayer } from "../lib/storage";
import {
  totalScore,
  missionLabel,
  missionMaxScore,
  isObservatory,
  type Mission,
} from "@outlier/game-engine";
import { QUESTIONS, questionById } from "@outlier/question-engine";
import {
  DESTINATIONS,
  destination,
  rarityScore,
  rarityTierLabel,
  hasRarityEstimate,
} from "@outlier/scoring-engine";
import { date, number } from "../lib/format";
import { Mark } from "./Planet";
type Base = { player: Player; heading: Ref<HTMLHeadingElement> };
type Nav = { go: (screen: "home" | "mission") => void; hasFlight: boolean };
const discoverableCount = new Set(
  QUESTIONS.flatMap((q) => q.answers.map((a) => a.id)),
).size;
function entriesFor(player: Player) {
  return Object.entries(player.discoveries).map(([id, d]) => {
    const question = questionById(d.questionId, d.contentVersion);
    const answer = question.answers.find(
      (a) => a.id === (d.originalEntityId ?? id),
    );
    if (!answer)
      throw new Error("Saved discovery does not match its source question");
    return { ...answer, id, question };
  });
}
export function AtlasView({ player, heading }: Base) {
  return (
    <section className="interior">
      <p className="eyebrow">NAVIGATION / STAR ATLAS</p>
      <h1 ref={heading} tabIndex={-1}>
        A little further.
        <br />
        <em>Every time.</em>
      </h1>
      <p className="section-description">
        Your strongest expedition charts this atlas. Reach a destination in a
        single flight to unlock it.
      </p>
      <div className="atlas">
        {DESTINATIONS.map((d, i) => (
          <article
            className={player.bestScore >= d.threshold ? "unlocked" : ""}
            key={d.name}
          >
            <div className={`atlas-orb orb-${i}`} />
            <div>
              <span className="eyebrow">SECTOR {number(i)}</span>
              <h2>{d.name}</h2>
              <p>
                {d.threshold} propulsion ·{" "}
                {player.bestScore >= d.threshold ? "Explored" : "Uncharted"}
              </p>
            </div>
          </article>
        ))}
      </div>
      <p className="fine-print">
        Stylised game destinations. Scores do not represent physical distance or
        realistic travel times.
      </p>
    </section>
  );
}

export function CodexView({ player, heading, go, hasFlight }: Base & Nav) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All categories");
  const discovered = entriesFor(player);
  return (
    <section className="interior">
      <p className="eyebrow">PERSONAL KNOWLEDGE ARCHIVE</p>
      <div className="section-heading">
        <h1 ref={heading} tabIndex={-1}>
          Curiosity,
          <br />
          <em>collected.</em>
        </h1>
        <div className="collection-count">
          <strong>{number(discovered.length)}</strong>
          <span>OF {discoverableCount} ENTRIES</span>
        </div>
      </div>
      <p className="section-description">
        A record of the knowledge that carried you further.
      </p>
      <div className="filter-row">
        <label>
          Search discoveries
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="A name, a new connection…"
          />
        </label>
        <label>
          Field of knowledge
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {[
              "All categories",
              ...new Set(QUESTIONS.map((q) => q.category)),
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="codex-grid">
        {discovered
          .filter(
            (a) =>
              (filter === "All categories" || a.question.category === filter) &&
              `${a.name} ${a.description}`
                .toLowerCase()
                .includes(search.toLowerCase()),
          )
          .map((a) => (
            <article className="codex-entry" key={a.id}>
              <span className="eyebrow">{a.question.category}</span>
              <h2>{a.name}</h2>
              <p>{a.description}</p>
              <span className="rarity-label">
                {hasRarityEstimate(a, a.question.answers)
                  ? rarityTierLabel(
                      rarityScore(a, a.question.answers),
                      player.discoveries[a.id].contentVersion === "content-3" ||
                        player.discoveries[a.id].contentVersion === "content-4",
                    )
                  : "Unranked"}{" "}
                <small>ESTIMATED</small>
              </span>
              <div className="entry-meta">
                Discovered {date(player.discoveries[a.id].at)}
                <br />
                Flight {player.discoveries[a.id].missionId.slice(0, 8)}
              </div>
              <a
                className="source"
                href={a.question.source.url}
                target="_blank"
                rel="noreferrer"
              >
                {a.question.source.title} ↗
              </a>
            </article>
          ))}
      </div>
      {!discovered.length ? (
        <div className="empty-state">
          <Mark />
          <h2>Your universe is waiting.</h2>
          <p>
            Correct answers become discoveries. Your first flight is the
            beginning.
          </p>
          <button
            className="secondary"
            onClick={() => go(hasFlight ? "mission" : "home")}
          >
            {hasFlight ? "Resume expedition" : "Return to Launch Control"} →
          </button>
        </div>
      ) : (
        !discovered.some(
          (a) =>
            (filter === "All categories" || a.question.category === filter) &&
            `${a.name} ${a.description}`
              .toLowerCase()
              .includes(search.toLowerCase()),
        ) && (
          <p className="empty-state">No discoveries match these coordinates.</p>
        )
      )}
    </section>
  );
}

export function HistoryView({
  player,
  heading,
  go,
  hasFlight,
  onReport,
}: Base & Nav & { onReport: (m: Mission) => void }) {
  return (
    <section className="interior">
      <p className="eyebrow">PERSONAL FLIGHT RECORD</p>
      <h1 ref={heading} tabIndex={-1}>
        Every flight
        <br />
        <em>leaves a trace.</em>
      </h1>
      {!player.history.length ? (
        <div className="empty-state">
          <h2>No completed expeditions yet.</h2>
          <p>Your last 50 completed flights will be recorded here.</p>
          <button
            className="secondary"
            onClick={() => go(hasFlight ? "mission" : "home")}
          >
            {hasFlight ? "Resume expedition" : "Return to Launch Control"} →
          </button>
        </div>
      ) : (
        <div className="history-list">
          {player.history.map((m) => (
            <button
              className="history-row"
              key={m.id}
              onClick={() => onReport(m)}
            >
              <span>
                <strong>
                  {isObservatory(m)
                    ? "Observatory"
                    : destination(totalScore(m)).name}
                </strong>
                <small>
                  {date(m.startedAt)} · {missionLabel(m)}
                </small>
              </span>
              <strong>
                {totalScore(m)} <small>/ {missionMaxScore(m)}</small> ↗
              </strong>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function SettingsView({
  player,
  heading,
  disabled,
  hasFlight,
  updateSettings,
  exportData,
  exportObservations,
  commit,
  setNotice,
}: Base & {
  disabled: boolean;
  hasFlight: boolean;
  updateSettings: (settings: Player["settings"]) => Promise<void>;
  exportData: () => void;
  exportObservations?: () => void;
  commit: (p: Player, reset?: boolean) => Promise<boolean>;
  setNotice: (notice: string) => void;
}) {
  const [resetConfirm, setResetConfirm] = useState(false);
  return (
    <section className="interior settings-page">
      <p className="eyebrow">FLIGHT PREFERENCES</p>
      <h1 ref={heading} tabIndex={-1}>
        Make room
        <br />
        <em>for your mind.</em>
      </h1>
      <div className="settings-panel">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={player.settings.untimed}
            disabled={disabled || !!hasFlight}
            onChange={(e) =>
              void updateSettings({
                ...player.settings,
                untimed: e.target.checked,
              })
            }
          />
          <span>
            <strong>Untimed exploration</strong>
            <small>
              Applies to your next expedition.
              {hasFlight
                ? " Complete your current flight before changing this setting."
                : ""}
            </small>
          </span>
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={player.settings.reducedMotion}
            disabled={disabled}
            onChange={(e) =>
              void updateSettings({
                ...player.settings,
                reducedMotion: e.target.checked,
              })
            }
          />
          <span>
            <strong>Reduce motion</strong>
            <small>Your system preference is also respected.</small>
          </span>
        </label>
        <div className="setting-row">
          <div>
            <h2>Your data. Your device.</h2>
            <p>
              No accounts or tracking. Export a readable copy of your progress.
            </p>
          </div>
          <button className="secondary" onClick={exportData}>
            Export flight data ↗
          </button>
        </div>
        {exportObservations && (
          <div className="setting-row">
            <div>
              <h2>Local playtest observations</h2>
              <p>
                Export saved observations as a separate file. Share it only if
                you choose.
              </p>
            </div>
            <button className="secondary" onClick={exportObservations}>
              Export playtest observations
            </button>
          </div>
        )}
        <div className="setting-row">
          <div>
            <h2>A fresh departure</h2>
            <p>
              Reset all missions, discoveries and preferences on this device.
            </p>
          </div>
          {resetConfirm ? (
            <div className="button-row">
              <button
                className="danger"
                disabled={disabled}
                onClick={() =>
                  void commit(
                    { ...freshPlayer(), revision: player.revision },
                    true,
                  ).then((ok) => {
                    if (ok) {
                      setResetConfirm(false);
                      setNotice("Device data reset.");
                    }
                  })
                }
              >
                Confirm reset
              </button>
              <button
                className="secondary"
                onClick={() => setResetConfirm(false)}
              >
                Keep my data
              </button>
            </div>
          ) : (
            <button className="secondary" onClick={() => setResetConfirm(true)}>
              Reset device data
            </button>
          )}
        </div>
        <p className="fine-print">
          Content snapshot: content-4 · Estimated rarity: editorial-1
          <br />
          Audio is off. Data import, installation and offline startup are not
          yet available.
        </p>
      </div>
    </section>
  );
}
