import { answerExplanation } from "@outlier/question-engine";
import { SHIPS, roundRarity } from "@outlier/career-engine";
import type { Ref, FormEvent, Dispatch, SetStateAction } from "react";
import type { Question } from "@outlier/knowledge-schema";
import {
  roundToken,
  missionMaxScore,
  missionLabel,
  isObservatory,
  type Event,
  type Mission,
  type RoundResult,
} from "@outlier/game-engine";
import { destination, rarityScore } from "@outlier/scoring-engine";
import { number } from "../lib/format";
import Playtest from "./Playtest";
import Spacecraft from "./Spacecraft";
import { FlightJourney } from "./FlightJourney";
import type { PlaytestMode } from "../lib/playtest";

type Props = {
  playtestMode: PlaytestMode;
  mission: Mission;
  current: Question;
  latest: RoundResult | undefined;
  disabled: boolean;
  heading: Ref<HTMLHeadingElement>;
  input: Ref<HTMLInputElement>;
  answer: string;
  notice: string;
  seconds: number | null;
  score: number;
  go: (screen: "home") => void;
  dispatch: (event: Event) => Promise<void>;
  submit: (event: FormEvent) => Promise<void>;
  setAnswer: Dispatch<SetStateAction<string>>;
  setNotice: Dispatch<SetStateAction<string>>;
};
const resultLabels = {
  valid: ["ANSWER CONFIRMED", "✦"],
  invalid: ["OUTSIDE THE ANSWER SET", "◇"],
  ambiguous: ["CLARIFICATION NEEDED", "◇"],
  passed: ["QUESTION PASSED", "→"],
  timeout: ["WINDOW CLOSED", "◌"],
} satisfies Record<RoundResult["verdict"], [string, string]>;
const tierMarks: Record<string, string> = {
  Common: "·",
  Uncommon: "✧",
  Rare: "✦",
  Epic: "◈",
  Legendary: "✷",
  Quasar: "✺",
};

export default function MissionConsole({
  mission,
  current,
  latest,
  disabled,
  heading,
  input,
  answer,
  notice,
  seconds,
  score,
  go,
  dispatch,
  submit,
  setAnswer,
  setNotice,
  playtestMode,
}: Props) {
  const practice = isObservatory(mission);
  const matchedAnswer = current.answers.find((a) => a.id === latest?.entityId);
  const ship = SHIPS.find(
    (item) => item.id === (mission.shipId ?? "pathfinder"),
  )!;
  const maximum = missionMaxScore(mission);
  const active = mission.phase === "active";
  const rarity =
    latest && mission.phase === "reveal" ? roundRarity(mission, latest) : null;
  const completeRound = mission.index === 6;
  return (
    <section
      className="mission-page voyager-mission"
      data-phase={mission.phase}
    >
      <div className="mission-topline">
        <button className="text-button" onClick={() => go("home")}>
          ← Launch Control
        </button>
        <span>
          {mission.challenge
            ? missionLabel(mission)
            : practice
              ? "OBSERVATORY PRACTICE"
              : mission.mode === "practice"
                ? "UNTIMED EXPLORATION"
                : "FLAGSHIP EXPEDITION"}{" "}
          <span className="mission-ticket">
            / {mission.id.slice(0, 8).toUpperCase()}
          </span>
        </span>
      </div>
      {mission.phase === "briefing" ? (
        <div
          className="briefing voyager-briefing"
          data-mode={practice ? "practice" : "flagship"}
        >
          <div className="briefing-copy">
            <p className="eyebrow">
              {practice ? "Untimed practice" : "Ready for departure"}
            </p>
            <h1 ref={heading} tabIndex={-1}>
              {mission.challenge ? (
                mission.challenge.kind === "daily" ? (
                  <>
                    Daily <em>Expedition.</em>
                  </>
                ) : (
                  <>
                    Wormhole <em>departure.</em>
                  </>
                )
              ) : practice ? (
                <>
                  Open the
                  <br />
                  <em>Observatory.</em>
                </>
              ) : (
                <>
                  Prepare for
                  <br />
                  <em>departure.</em>
                </>
              )}
            </h1>
            <p>
              {mission.challenge?.kind === "daily"
                ? `${mission.challenge.day} UTC · ${mission.challenge.replay ? "Replay for practice and new discoveries." : "Your first completion contributes to your career."}`
                : mission.challenge?.kind === "wormhole"
                  ? "Fly the shared question order and compare your results."
                  : practice
                    ? "Take your time. Every correct answer earns 60 practice points."
                    : "You have seven chances to remember something unexpected. A rarer correct answer takes you further."}
            </p>
            <dl className="launch-stats">
              <div>
                <dt>Rounds</dt>
                <dd>07</dd>
              </div>
              <div>
                <dt>Response window</dt>
                <dd>
                  {mission.duration ? `${mission.duration} s` : "Untimed"}
                </dd>
              </div>
              <div>
                <dt>{practice ? "Max practice points" : "Max propulsion"}</dt>
                <dd>{maximum}</dd>
              </div>
            </dl>
            <button
              className="primary"
              disabled={disabled}
              onClick={() => void dispatch({ type: "start", at: Date.now() })}
            >
              Begin expedition <span aria-hidden="true">↗</span>
            </button>
          </div>
          <figure className="briefing-ship">
            <i aria-hidden="true" />
            <Spacecraft id={ship.id} />
            <figcaption>
              {ship.name}
              <span>{ship.role}</span>
            </figcaption>
          </figure>
        </div>
      ) : (
        <>
          <div
            className="round-track voyager-track"
            aria-label={`Round ${mission.index + 1} of 7`}
          >
            {mission.questionIds.map((id, i) => (
              <div
                key={id}
                className={`${i === mission.index ? "current" : ""} ${i < mission.results.length ? "resolved" : ""}`}
              >
                <span>{number(i + 1)}</span>
                <i />
              </div>
            ))}
          </div>
          <span className="sr-only" role="status">
            {active && seconds !== null && seconds <= 5
              ? "Five seconds or less remain in this round."
              : mission.phase === "reveal" && latest
                ? `${resultLabels[latest.verdict][0]}. ${latest.score} ${practice ? "practice points" : "propulsion"}.${rarity ? ` ${rarity}.` : ""}`
                : ""}
          </span>
          <div className="game-layout voyager-game">
            <aside
              className="flight-telemetry voyager-telemetry"
              aria-label="Expedition telemetry"
            >
              <div className="flight-instruments">
                <div
                  className="timer"
                  role="timer"
                  aria-label={
                    active
                      ? seconds === null
                        ? "Untimed round"
                        : `${seconds} seconds remaining`
                      : "Round resolved"
                  }
                >
                  <span>Remaining</span>
                  <strong
                    className={
                      seconds !== null && seconds <= 5 ? "low-time" : ""
                    }
                  >
                    {active ? (seconds === null ? "∞" : number(seconds)) : "—"}
                    {active && seconds !== null && <small> sec</small>}
                  </strong>
                </div>
                <div className="telemetry-score">
                  <span>{practice ? "Practice score" : "Propulsion"}</span>
                  <strong>
                    {score}
                    <small> / {maximum}</small>
                  </strong>
                </div>
              </div>
              <p className="flight-ship-name">{ship.name}</p>
              <FlightJourney
                ship={ship.id}
                score={score}
                max={maximum}
                practice={practice}
              />
            </aside>
            <div className="question-console">
              <p className="eyebrow">
                <span className="question-round">
                  Round {number(mission.index + 1)} / 07
                </span>{" "}
                <span className="category-tag">{current.category}</span>
              </p>
              <h1 ref={heading} tabIndex={-1}>
                {current.prompt}
              </h1>
              {active ? (
                <>
                  <p className="question-hint" id="question-hint">
                    {current.hint}
                  </p>
                  <form onSubmit={submit}>
                    <label htmlFor="answer">YOUR ANSWER</label>
                    <div className="answer-entry">
                      <input
                        ref={input}
                        id="answer"
                        name="answer"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="send"
                        maxLength={120}
                        value={answer}
                        onChange={(event) => {
                          setAnswer(event.target.value);
                          setNotice("");
                        }}
                        aria-describedby="question-hint answer-notice"
                        disabled={disabled}
                        placeholder="Enter an answer"
                      />
                      <button
                        className="input-submit"
                        type="submit"
                        disabled={disabled}
                        aria-label="Submit answer"
                      >
                        ↗
                      </button>
                    </div>
                    <div className="answer-controls">
                      <button
                        className="text-button"
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          void dispatch({
                            type: "pass",
                            at: Date.now(),
                            token: roundToken(mission),
                          })
                        }
                      >
                        Pass this question →
                      </button>
                    </div>
                    <p
                      id="answer-notice"
                      role="status"
                      className="answer-notice"
                    >
                      {notice}
                    </p>
                  </form>
                </>
              ) : (
                latest && (
                  <div
                    key={mission.index}
                    className="reveal voyager-reveal"
                    data-tone={rarity?.toLowerCase() ?? latest.verdict}
                  >
                    {rarity === "Quasar" && (
                      <svg
                        className="quasar-burst"
                        viewBox="0 0 280 160"
                        aria-hidden="true"
                      >
                        <g fill="none" stroke="currentColor">
                          <ellipse
                            cx="144"
                            cy="82"
                            rx="114"
                            ry="34"
                            transform="rotate(-20 144 82)"
                          />
                          <ellipse
                            cx="144"
                            cy="82"
                            rx="88"
                            ry="25"
                            transform="rotate(-20 144 82)"
                            opacity=".5"
                          />
                          <path
                            d="M131 130 155 30m-29 72 31-42M98 83h91"
                            opacity=".7"
                          />
                        </g>
                      </svg>
                    )}
                    <div className="reveal-heading">
                      <span className="reveal-mark" aria-hidden="true">
                        {rarity
                          ? tierMarks[rarity]
                          : resultLabels[latest.verdict][1]}
                      </span>
                      <p className="eyebrow">
                        {resultLabels[latest.verdict][0]}
                      </p>
                    </div>
                    <div className="reveal-main">
                      <h2>
                        {matchedAnswer?.name ??
                          (latest.verdict === "invalid"
                            ? latest.answer
                            : latest.verdict === "timeout"
                              ? "Time expired."
                              : "Ready for the next question.")}
                      </h2>
                      <strong>+{latest.score}</strong>
                    </div>
                    <p>
                      {matchedAnswer
                        ? answerExplanation(current, matchedAnswer)
                        : latest.reason}
                    </p>
                    {latest.verdict === "valid" && (
                      <>
                        <p className="rarity-label">
                          {rarity ?? "Unranked"}{" "}
                          <span>
                            {practice ? "PRACTICE POINTS" : "ESTIMATED RARITY"}
                            {latest.method === "fuzzy"
                              ? " · SPELLING CORRECTED"
                              : ""}
                          </span>
                        </p>
                        {practice ? (
                          <p className="fine-print">
                            Every correct Observatory answer earns 60 practice
                            points.
                          </p>
                        ) : rarity ? (
                          <p className="fine-print">
                            {current.rarity?.reason ?? current.priorRationale}{" "}
                            Editorial estimate.
                          </p>
                        ) : (
                          <p className="fine-print">
                            This answer earns a neutral 60 points because its
                            rarity is uncertain.
                          </p>
                        )}
                        {!practice && (
                          <p className="reveal-destination">
                            {destination(score).name} · {score}/700 propulsion
                          </p>
                        )}
                      </>
                    )}
                    <div className="reveal-actions">
                      <button
                        className="primary"
                        onClick={() =>
                          void dispatch({ type: "next", at: Date.now() })
                        }
                        disabled={disabled}
                      >
                        {completeRound
                          ? "View expedition report"
                          : "Next question"}{" "}
                        <span aria-hidden="true">→</span>
                      </button>
                      <a
                        className="source"
                        href={current.source.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {current.source.title} ↗
                      </a>
                    </div>
                    <details>
                      <summary>
                        Explore all {current.answers.length} valid answers
                      </summary>
                      <div className="answer-list">
                        {current.answers.map((a) => (
                          <span key={a.id}>
                            {a.name}
                            <small>{rarityScore(a, current.answers)}</small>
                          </span>
                        ))}
                      </div>
                    </details>
                  </div>
                )
              )}
              {playtestMode === "calibration" && active && (
                <Playtest key={mission.index} mission={mission} calibration />
              )}
              {playtestMode === "feedback" && mission.phase === "reveal" && (
                <Playtest
                  key={mission.index}
                  mission={mission}
                  calibration={false}
                />
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
