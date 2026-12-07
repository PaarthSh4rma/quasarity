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
import {
  PATCHES,
  SHIPS,
  rarityDistribution,
  roundRarity,
} from "@outlier/career-engine";
import { FlightJourney } from "./FlightJourney";
import { PatchMark } from "./CareerViews";
import type { Player } from "../lib/storage";
import { canonicalEntity } from "@outlier/question-engine";
type Props = {
  player: Player;
  mission: Mission;
  heading: Ref<HTMLHeadingElement>;
  disabled: boolean;
  hasFlight: boolean;
  launch: () => Promise<void>;
  go: (screen: "mission") => void;
  copyReport: (m: Mission, clipboard?: boolean) => Promise<void>;
  replay: (m: Mission) => void;
  share: string;
};
export default function ExpeditionReport({
  mission: m,
  player,
  heading,
  disabled,
  hasFlight,
  launch,
  go,
  copyReport,
  replay,
  share,
}: Props) {
  const points = totalScore(m);
  const practice = isObservatory(m);
  const valid = m.results.filter((r) => r.verdict === "valid");
  const strongest = [...valid].sort((a, b) => b.score - a.score)[0];
  const ship = SHIPS.find((ship) => ship.id === (m.shipId ?? "pathfinder"))!;
  const discoveries = Object.entries(player.discoveries).filter(
    ([, d]) => d.missionId === m.id,
  );
  const patches = PATCHES.filter(
    (patch) => player.career.patches[patch.id]?.missionId === m.id,
  );
  const newShips = SHIPS.filter(
    (item) => player.career.unlockedShips[item.id]?.missionId === m.id,
  );
  const distribution = Object.entries(rarityDistribution(m));
  return (
    <section className="report-page voyager-report">
      <div className="report-hero">
        <div className="report-hero-copy">
          <p className="eyebrow">EXPEDITION COMPLETE / FLIGHT REPORT</p>
          <h1 ref={heading} tabIndex={-1}>
            {practice ? (
              <>
                Observatory <em>record.</em>
              </>
            ) : (
              <>
                Flight <em>complete.</em>
              </>
            )}
          </h1>
          <p>
            {ship.name} · {missionLabel(m)} · {date(m.startedAt)}
          </p>
          <div className="report-score">
            <strong>{points}</strong>
            <span>
              / {missionMaxScore(m)}{" "}
              {practice ? "PRACTICE POINTS" : "PROPULSION"}
            </span>
          </div>
        </div>
        <FlightJourney
          score={points}
          max={missionMaxScore(m)}
          ship={ship.id}
          practice={practice}
        />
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
      {m.challenge?.kind === "wormhole" && (
        <section className="horizon-panel">
          <h2>Wormhole comparison</h2>
          <p>
            Your flight · {points}/700 propulsion · {valid.length}/7 correct
          </p>
          <p>
            Shared result · {m.challenge.reference.score}/700 propulsion ·{" "}
            {m.challenge.reference.correct}/7 correct
          </p>
          <p>The shared result is unverified and self-reported.</p>
        </section>
      )}
      {m.challenge?.kind === "daily" && (
        <section className="horizon-panel">
          <h2>
            {m.challenge.replay ? "Daily replay" : "First daily completion"}
          </h2>
          <p>
            {m.challenge.day} UTC · First score{" "}
            {player.daily[m.challenge.day]?.first.score}/700 · Personal best{" "}
            {player.daily[m.challenge.day]?.best.score}/700
          </p>
        </section>
      )}
      {!practice && (
        <div
          className="report-rarity-summary"
          aria-label="Estimated rarity distribution"
        >
          <span>Estimated rarity</span>
          {distribution.length ? (
            distribution.map(([tier, count]) => (
              <span key={tier}>
                <strong>{count}</strong> {tier}
              </span>
            ))
          ) : (
            <p>No ranked answers on this flight.</p>
          )}
        </div>
      )}
      {(patches.length > 0 ||
        newShips.length > 0 ||
        discoveries.length > 0) && (
        <section className="report-rewards" aria-labelledby="rewards-heading">
          <p className="eyebrow">Career record</p>
          <h2 id="rewards-heading">New on this flight</h2>
          {patches.length > 0 && (
            <ul className="report-patches">
              {patches.map((patch) => (
                <li key={patch.id}>
                  <PatchMark index={PATCHES.indexOf(patch)} />
                  <div>
                    <strong>{patch.name}</strong>
                    <small>Mission patch earned</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {newShips.map((item) => (
            <p key={item.id}>
              <strong>{item.name}</strong> is now available in the Hangar.
            </p>
          ))}
          {discoveries.length > 0 && (
            <p>
              {discoveries.length} new discoveries ·{" "}
              {discoveries
                .map(([id]) => canonicalEntity(id)?.name ?? id)
                .join(", ")}
            </p>
          )}
        </section>
      )}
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
        {!practice && m.mode === "explore" && (
          <button
            className="secondary"
            onClick={() => void copyReport(m, true)}
          >
            Copy Wormhole link
          </button>
        )}
        {m.challenge && (
          <button
            className="secondary"
            disabled={disabled || hasFlight}
            onClick={() => replay(m)}
          >
            Replay challenge
          </button>
        )}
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
        <h2>Round-by-round log</h2>
        {m.results.map((r, i) => {
          const q = questionById(r.questionId, m.contentVersion);
          const entity = q.answers.find((a) => a.id === r.entityId);
          const tier = roundRarity(m, r);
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
                  <summary>
                    {entity ? "Alternative answers" : "Missed opportunities"} ·{" "}
                    {q.answers.length} valid answers
                  </summary>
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
              <div className="round-points">
                <strong>+{r.score}</strong>
                {tier && <small>{tier}</small>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
