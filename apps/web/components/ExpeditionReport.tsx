import type { Ref } from "react";
import {
  totalScore,
  missionLabel,
  missionMaxScore,
  isObservatory,
  type Mission,
} from "@outlier/game-engine";
import { questionById } from "@outlier/question-engine";
import { destination, rarityScore } from "@outlier/scoring-engine";
import { date, number } from "../lib/format";
type Props = {
  mission: Mission;
  heading: Ref<HTMLHeadingElement>;
  disabled: boolean;
  hasFlight: boolean;
  launch: () => Promise<void>;
  go: (screen: "mission") => void;
  copyReport: (m: Mission) => Promise<void>;
  share: string;
};
export default function ExpeditionReport({
  mission: m,
  heading,
  disabled,
  hasFlight,
  launch,
  go,
  copyReport,
  share,
}: Props) {
  const points = totalScore(m);
  const practice = isObservatory(m);
  const valid = m.results.filter((r) => r.verdict === "valid");
  const strongest = [...valid].sort((a, b) => b.score - a.score)[0];
  return (
    <section className="report-page">
      <p className="eyebrow">EXPEDITION COMPLETE / FLIGHT REPORT</p>
      <div className="section-heading">
        <h1 ref={heading} tabIndex={-1}>
          You went beyond
          <br />
          <em>the obvious.</em>
        </h1>
        <div className="report-score">
          <strong>{points}</strong>
          <span>
            / {missionMaxScore(m)} {practice ? "PRACTICE POINTS" : "PROPULSION"}
          </span>
        </div>
      </div>
      <div className="report-metrics">
        <div>
          <span>{practice ? "MODE" : "DESTINATION REACHED"}</span>
          <strong>{practice ? "Observatory" : destination(points).name}</strong>
        </div>
        <div>
          <span>VERIFIED ANSWERS</span>
          <strong>
            {valid.length} <small>/ 7 rounds</small>
          </strong>
        </div>
        <div>
          <span>
            {practice ? "DISCOVERY HIGHLIGHT" : "STRONGEST DISCOVERY"}
          </span>
          <strong>
            {strongest
              ? questionById(
                  strongest.questionId,
                  m.contentVersion,
                ).answers.find((a) => a.id === strongest.entityId)?.name
              : "Still out there"}
          </strong>
        </div>
      </div>
      <p className="fine-print">
        {missionLabel(m)} · {practice ? "Practice points" : "Estimated rarity"}{" "}
        · Local, unverified score · {date(m.startedAt)}
      </p>
      <div className="report-actions">
        <button
          className="primary"
          disabled={disabled || !!hasFlight}
          onClick={launch}
        >
          Launch another expedition <span>↗</span>
        </button>
        <button className="secondary" onClick={() => void copyReport(m)}>
          Share flight report ↗
        </button>
      </div>
      {hasFlight && (
        <button className="text-button" onClick={() => go("mission")}>
          Return to your active expedition →
        </button>
      )}
      {share && (
        <textarea
          className="share-output"
          aria-label="Spoiler-free flight report"
          readOnly
          value={share}
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="report-rounds">
        {m.results.map((r, i) => {
          const q = questionById(r.questionId, m.contentVersion);
          const entity = q.answers.find((a) => a.id === r.entityId);
          return (
            <article className="report-round" key={r.questionId}>
              <span className="round-number">{number(i + 1)}</span>
              <div>
                <span className="eyebrow">{q.category}</span>
                <h2>{q.prompt}</h2>
                <p>
                  <span className={entity ? "success-text" : "muted"}>
                    {entity
                      ? entity.name
                      : r.verdict === "timeout"
                        ? "Time expired"
                        : r.verdict === "passed"
                          ? "Passed"
                          : `“${r.answer}” — outside the answer set`}
                  </span>
                </p>
                <details>
                  <summary>Explore {q.answers.length} valid answers</summary>
                  <div className="answer-list">
                    {q.answers.map((a) => (
                      <span key={a.id}>
                        {a.name} <small>{rarityScore(a, q.answers)}</small>
                      </span>
                    ))}
                  </div>
                  <a
                    className="source"
                    href={q.source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {q.source.title} ↗
                  </a>
                </details>
              </div>
              <strong className="round-points">+{r.score}</strong>
            </article>
          );
        })}
      </div>
    </section>
  );
}
