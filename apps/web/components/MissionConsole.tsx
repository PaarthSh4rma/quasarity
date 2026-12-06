import { answerExplanation } from "@outlier/question-engine";
import type { Ref, FormEvent, Dispatch, SetStateAction } from "react";
import type { Question } from "@outlier/knowledge-schema";
import {
  roundToken,
  missionMaxScore,
  isObservatory,
  type Event,
  type Mission,
  type RoundResult,
} from "@outlier/game-engine";
import {
  DESTINATIONS,
  progress,
  rarityScore,
  rarityTierLabel,
  hasRarityEstimate,
} from "@outlier/scoring-engine";
import { number } from "../lib/format";
import Playtest from "./Playtest";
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
  return (
    <section className="mission-page">
      <div className="mission-topline">
        <button className="text-button" onClick={() => go("home")}>
          ← Launch Control
        </button>
        <span>
          {mission.mode === "practice"
            ? practice
              ? "OBSERVATORY PRACTICE"
              : "UNTIMED EXPLORATION"
            : "FREE EXPLORATION"}{" "}
          / FLIGHT {mission.id.slice(0, 8).toUpperCase()}
        </span>
      </div>
      {mission.phase === "briefing" ? (
        <div className="briefing">
          <p className="eyebrow">MISSION BRIEFING / EXPEDITION 01</p>
          <h1 ref={heading} tabIndex={-1}>
            Leave the
            <br />
            <em>familiar behind.</em>
          </h1>
          <p>
            Seven questions. Many right answers.
            <br />
            Find one that’s a little less expected.
          </p>
          <div className="briefing-stats">
            <div>
              <strong>07</strong>
              <span>ROUNDS</span>
            </div>
            <div>
              <strong>{mission.duration ?? "∞"}</strong>
              <span>{mission.duration ? "SECONDS EACH" : "NO TIMER"}</span>
            </div>
            <div>
              <strong>{missionMaxScore(mission)}</strong>
              <span>{practice ? "MAX PRACTICE POINTS" : "MAX PROPULSION"}</span>
            </div>
          </div>
          <button
            className="primary"
            disabled={disabled}
            onClick={() => void dispatch({ type: "start", at: Date.now() })}
          >
            Begin expedition <span>↗</span>
          </button>
          <p className="fine-print">
            {practice
              ? "Every correct answer earns 60 practice points. Pass any question."
              : "Rarity is estimated. Pass any question. There’s always another expedition."}
          </p>
        </div>
      ) : (
        <>
          <div
            className="round-track"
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
            {mission.phase === "active" && seconds !== null && seconds <= 5
              ? "Five seconds or less remain in this round."
              : ""}
          </span>
          <div className="game-layout">
            <div className="question-console">
              <p className="eyebrow">
                {number(mission.index + 1)} / 07{" "}
                <span className="category-tag">{current.category}</span>
              </p>
              <h1 ref={heading} tabIndex={-1}>
                {current.prompt}
              </h1>
              {mission.phase === "active" ? (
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
                        maxLength={120}
                        value={answer}
                        onChange={(e) => {
                          setAnswer(e.target.value);
                          setNotice("");
                        }}
                        aria-describedby="question-hint answer-notice"
                        disabled={disabled}
                        placeholder="Think beyond the obvious…"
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
                      <span>ENTER TO TRANSMIT</span>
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
                  <div className="reveal" aria-live="polite">
                    <p
                      className={`eyebrow ${latest.verdict === "valid" ? "success-text" : ""}`}
                    >
                      {latest.verdict === "valid"
                        ? "ANSWER CONFIRMED"
                        : latest.verdict === "timeout"
                          ? "WINDOW CLOSED"
                          : latest.verdict === "passed"
                            ? "QUESTION PASSED"
                            : "OUTSIDE THE ANSWER SET"}
                    </p>
                    <div className="reveal-main">
                      <h2>
                        {latest.entityId
                          ? current.answers.find(
                              (a) => a.id === latest.entityId,
                            )?.name
                          : latest.verdict === "invalid"
                            ? latest.answer
                            : "On to the next horizon."}
                      </h2>
                      <strong>+{latest.score}</strong>
                    </div>
                    <p>
                      {matchedAnswer
                        ? answerExplanation(current, matchedAnswer)
                        : latest.reason}
                    </p>
                    {latest.verdict === "valid" && (
                      <p className="rarity-label">
                        {current.answers.some(
                          (a) =>
                            a.id === latest.entityId &&
                            hasRarityEstimate(a, current.answers),
                        )
                          ? rarityTierLabel(
                              latest.score,
                              mission.contentVersion === "content-3" ||
                                mission.contentVersion === "content-4",
                            )
                          : "Unranked"}{" "}
                        <span>
                          {current.rarity?.eligible === false
                            ? "PRACTICE POINTS"
                            : "ESTIMATED RARITY"}
                          {latest.method === "fuzzy"
                            ? " · SPELLING CORRECTED"
                            : ""}
                        </span>
                      </p>
                    )}
                    {latest.verdict === "valid" &&
                      matchedAnswer &&
                      !hasRarityEstimate(matchedAnswer, current.answers) && (
                        <p className="fine-print">
                          {practice
                            ? "Every correct Observatory answer earns 60 practice points."
                            : "This answer earns a neutral 60 points because its rarity is uncertain."}
                        </p>
                      )}
                    {latest.verdict === "valid" && current.rarity?.eligible && (
                      <p className="fine-print">
                        {current.rarity.reason} Editorial estimate.
                      </p>
                    )}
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
                    <a
                      className="source"
                      href={current.source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {current.source.title} ↗
                    </a>
                    <button
                      className="primary"
                      onClick={() =>
                        void dispatch({ type: "next", at: Date.now() })
                      }
                      disabled={disabled}
                    >
                      {mission.index === 6
                        ? "View expedition report"
                        : "Next question"}{" "}
                      <span>→</span>
                    </button>
                  </div>
                )
              )}
              {playtestMode === "calibration" && mission.phase === "active" && (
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
            <aside
              className="flight-telemetry"
              aria-label="Expedition telemetry"
            >
              <div
                className="timer"
                role="timer"
                aria-label={
                  mission.phase === "active"
                    ? seconds === null
                      ? "Untimed round"
                      : `${seconds} seconds remaining`
                    : "Round resolved"
                }
              >
                <span>RESPONSE WINDOW</span>
                <strong
                  className={seconds !== null && seconds <= 5 ? "low-time" : ""}
                >
                  {mission.phase === "active"
                    ? seconds === null
                      ? "∞"
                      : number(seconds)
                    : "—"}
                  <small>
                    {seconds !== null && mission.phase === "active"
                      ? "SEC"
                      : ""}
                  </small>
                </strong>
              </div>
              <div className="telemetry-score">
                <span>TOTAL PROPULSION</span>
                <strong>
                  {score}
                  <small>/ {missionMaxScore(mission)}</small>
                </strong>
              </div>
              <div className="mini-route">
                <div className="route-line">
                  <i style={{ height: `${progress(score) * 100}%` }} />
                </div>
                {DESTINATIONS.map((d) => (
                  <div
                    key={d.name}
                    className={score >= d.threshold ? "reached" : ""}
                  >
                    <i />
                    <span>{d.name}</span>
                  </div>
                ))}
              </div>
              <p className="fine-print">
                A fictional flight path.
                <br />
                Real knowledge powers it.
              </p>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
