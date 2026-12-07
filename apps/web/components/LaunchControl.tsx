import type { Ref } from "react";
import { frontierFor, SHIPS, type CareerTotals } from "@outlier/career-engine";
import type { Player } from "../lib/storage";
import Departure from "./Departure";

type Props = {
  player: Player | null;
  career: CareerTotals | null;
  hasFlight: boolean;
  disabled: boolean;
  launch: () => Promise<void>;
  practice: () => Promise<void>;
  daily: () => void;
  today: string | null;
  dailyDone: boolean;
  offlineReady: boolean;
  go: (
    screen:
      | "mission"
      | "atlas"
      | "hangar"
      | "codex"
      | "profile"
      | "daily"
      | "wormhole"
      | "settings",
  ) => void;
  updateSettings: (settings: Player["settings"]) => Promise<void>;
  heading: Ref<HTMLHeadingElement>;
};

export default function LaunchControl({
  player,
  career,
  hasFlight,
  disabled,
  launch,
  practice,
  daily,
  today,
  dailyDone,
  offlineReady,
  go,
  updateSettings,
  heading,
}: Props) {
  const ship =
    SHIPS.find((entry) => entry.id === player?.selectedShip) ?? SHIPS[0];
  const frontier = frontierFor(career?.propulsion ?? 0);
  return (
    <section className="voyager-launch">
      <div className="departure-stage">
        <Departure ship={ship.id} />
        <div className="departure-copy">
          <p className="eyebrow launch-kicker">
            <span className="signal-dot" /> Launch Control
          </p>
          <h1 ref={heading} tabIndex={-1}>
            Extraordinary
            <br className="hero-break" /> answers.
            <br />
            <em>
              Extraordinary
              <br className="hero-break" /> distances.
            </em>
          </h1>
          <p className="departure-description">
            One question. Many right answers. The less obvious your answer, the
            further your spacecraft travels.
          </p>
          <div className="departure-actions">
            <button
              className="primary"
              disabled={disabled}
              onClick={() => (hasFlight ? go("mission") : void launch())}
            >
              {hasFlight ? "Resume expedition" : "Launch expedition"}{" "}
              <span aria-hidden="true">↗</span>
            </button>
            {!hasFlight && (
              <button
                className="secondary"
                disabled={disabled}
                onClick={() => void practice()}
              >
                Open Observatory <span aria-hidden="true">↗</span>
              </button>
            )}
          </div>
          <p className="action-note">
            Free Exploration · Seven rounds · Unlimited
          </p>
          <div className="horizon-entry">
            <button
              className="secondary"
              disabled={disabled || hasFlight || !today}
              onClick={daily}
            >
              {dailyDone ? "Replay Daily Expedition" : "Daily Expedition"}
            </button>
            <button
              className="text-button"
              disabled={!player}
              onClick={() => go("daily")}
            >
              Daily archive
            </button>
            <button
              className="text-button"
              disabled={!player}
              onClick={() => go("wormhole")}
            >
              Wormhole
            </button>
            <button
              className="text-button"
              disabled={!player}
              onClick={() => go("settings")}
            >
              {offlineReady ? "Offline ready" : "Offline & installation"}
            </button>
          </div>
        </div>
        <button
          className="craft-callout"
          disabled={!player}
          onClick={() => go("hangar")}
        >
          <span>Assigned spacecraft</span>
          <strong>
            {ship.name} <span aria-hidden="true">↗</span>
          </strong>
        </button>
      </div>
      <div className="departure-navigation" aria-label="Flight preparation">
        <button
          className="departure-link"
          disabled={!player}
          onClick={() => go("atlas")}
        >
          <span>Current frontier</span>
          <strong>{frontier.name}</strong>
          <i aria-hidden="true">↗</i>
        </button>
        <button
          className="departure-link"
          disabled={!player}
          onClick={() => go("codex")}
        >
          <span>Discovery Codex</span>
          <strong>
            {Object.keys(player?.discoveries ?? {}).length} catalogued
          </strong>
          <i aria-hidden="true">↗</i>
        </button>
        <label className="toggle-row departure-toggle">
          <input
            type="checkbox"
            checked={player?.settings.untimed ?? false}
            disabled={disabled || hasFlight}
            onChange={(event) => {
              if (player)
                void updateSettings({
                  ...player.settings,
                  untimed: event.target.checked,
                });
            }}
          />
          <span>
            <strong>Untimed exploration</strong>
            <small>Applies to the next expedition.</small>
          </span>
        </label>
      </div>
      <details className="launch-instructions">
        <summary>How to fly</summary>
        <p>
          Enter one valid answer each round. Overlooked answers can earn more
          propulsion based on an estimated rarity for that question. Observatory
          gives you untimed practice with equal points for every correct answer.
        </p>
      </details>
    </section>
  );
}
