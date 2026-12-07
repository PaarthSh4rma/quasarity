import { useState, type Ref, type ReactNode } from "react";
import type { Player } from "../lib/storage";
import { freshPlayer } from "../lib/storage";
import {
  totalScore,
  missionLabel,
  missionMaxScore,
  isObservatory,
  type Mission,
} from "@outlier/game-engine";
import { SHIPS } from "@outlier/career-engine";
import { destination } from "@outlier/scoring-engine";
import { date } from "../lib/format";
import Spacecraft from "./Spacecraft";
type Base = { player: Player; heading: Ref<HTMLHeadingElement> };
type Nav = { go: (screen: "home" | "mission") => void; hasFlight: boolean };
export function HistoryView({
  player,
  heading,
  go,
  hasFlight,
  onReport,
}: Base & Nav & { onReport: (m: Mission) => void }) {
  return (
    <section className="interior voyager-interior">
      <header className="voyager-heading">
        <p className="eyebrow">Expedition archive</p>
        <h1 ref={heading} tabIndex={-1}>
          Flight <em>Log</em>
        </h1>
        <p>
          Revisit the route, answers and discoveries from your last 50 completed
          flights.
        </p>
      </header>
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
              <Spacecraft id={m.shipId ?? "pathfinder"} />
              <span>
                <strong>
                  {isObservatory(m)
                    ? "Observatory"
                    : destination(totalScore(m)).name}
                </strong>
                <small>
                  {date(m.startedAt)} · {missionLabel(m)} ·{" "}
                  {
                    SHIPS.find((ship) => ship.id === (m.shipId ?? "pathfinder"))
                      ?.name
                  }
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
  extraSettings,
}: Base & {
  disabled: boolean;
  hasFlight: boolean;
  updateSettings: (settings: Player["settings"]) => Promise<void>;
  exportData: () => void;
  exportObservations?: () => void;
  commit: (p: Player, reset?: boolean) => Promise<boolean>;
  setNotice: (notice: string) => void;
  extraSettings?: ReactNode;
}) {
  const [resetConfirm, setResetConfirm] = useState(false);
  return (
    <section className="interior voyager-interior settings-page">
      <header className="voyager-heading">
        <p className="eyebrow">Flight preferences</p>
        <h1 ref={heading} tabIndex={-1}>
          Flight <em>settings</em>
        </h1>
        <p>
          Set the pace, motion and sound of your expeditions on this device.
        </p>
      </header>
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
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={player.settings.sound}
            disabled={disabled}
            onChange={(event) =>
              void updateSettings({
                ...player.settings,
                sound: event.target.checked,
              })
            }
          />
          <span>
            <strong>Sound effects</strong>
            <small>Brief synthesized cues during play.</small>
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
        {extraSettings}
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
          Your current expedition, career, spacecraft and patch records are
          included in the local export.
        </p>
      </div>
    </section>
  );
}
