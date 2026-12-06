import { BUNDLE } from "@outlier/question-engine";
import type { Ref } from "react";
import type { Player } from "../lib/storage";
import Planet from "./Planet";
import { number } from "../lib/format";
type Props = {
  player: Player;
  hasFlight: boolean;
  disabled: boolean;
  launch: () => Promise<void>;
  go: (screen: "mission") => void;
  updateSettings: (settings: Player["settings"]) => Promise<void>;
  discoveredCount: number;
  heading: Ref<HTMLHeadingElement>;
};
export default function LaunchControl({
  player,
  hasFlight,
  disabled,
  launch,
  go,
  updateSettings,
  discoveredCount,
  heading,
}: Props) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="signal-dot" /> FLIGHT SYSTEMS ONLINE{" "}
            <span className="version">VOL. 001</span>
          </p>
          <h1 ref={heading} tabIndex={-1}>
            The obvious
            <br />
            is only
            <br />
            <em>the beginning.</em>
          </h1>
          <p className="hero-description">
            A universe of answers.
            <br />
            The rare ones take you further.
          </p>
          <div className="hero-action">
            {hasFlight ? (
              <button
                className="primary"
                disabled={disabled}
                onClick={() => go("mission")}
              >
                Resume expedition <span>↗</span>
              </button>
            ) : (
              <button className="primary" disabled={disabled} onClick={launch}>
                Launch expedition <span>↗</span>
              </button>
            )}
            <span className="action-note">
              7 QUESTIONS ·{" "}
              {player.settings.untimed ? "NO TIMER" : "25 SEC / ROUND"} · NO
              LIMITS
            </span>
          </div>
        </div>
        <Planet />
        <div className="scene-caption">
          <span>01 — FREE EXPLORATION</span>
          <span>KNOWLEDGE IS PROPULSION.</span>
        </div>
      </section>
      <section className="flight-deck" aria-labelledby="flight-plan-title">
        <div className="deck-intro">
          <p className="eyebrow">YOUR FLIGHT PLAN</p>
          <h2 id="flight-plan-title">
            Think a little
            <br /> further out.
          </h2>
          <p>
            Correct is the starting point.
            <br /> Unexpected is the destination.
          </p>
        </div>
        <div className="instructions">
          <article>
            <span>01</span>
            <div>
              <h3>Find your answer.</h3>
              <p>
                Every question has several correct answers. You only need one.
              </p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h3>Go for the overlooked.</h3>
              <p>
                Less obvious answers earn more propulsion. Rarity is an
                editorial estimate.
              </p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h3>See where it takes you.</h3>
              <p>
                Seven rounds chart your journey. Every correct answer adds to
                your Codex.
              </p>
            </div>
          </article>
        </div>
        <div className="mission-config">
          <span className="eyebrow">MISSION PARAMETERS</span>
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
              <small>A little more space to think.</small>
            </span>
          </label>
          <div className="local-stats">
            <div>
              <strong>{number(player.history.length)}</strong>
              <span>FLIGHTS LOGGED</span>
            </div>
            <div>
              <strong>{number(discoveredCount)}</strong>
              <span>DISCOVERIES</span>
            </div>
          </div>
          <p className="fine-print">
            Progress stays on this device.
            <br />
            No account. No ads. Just curiosity.
          </p>
        </div>
      </section>
      <div className="content-note">
        <span>THE FIRST EXPEDITION</span>
        <p>
          {BUNDLE.manifest.questionCount} source-grounded questions.{" "}
          {Object.keys(BUNDLE.manifest.categoryCounts).length} fields of
          knowledge. New content is automatically checked and awaits editorial
          acceptance.
        </p>
        <a
          href="https://github.com/PaarthSh4rma/outlier"
          target="_blank"
          rel="noreferrer"
        >
          Mission archive ↗
        </a>
      </div>
    </>
  );
}
