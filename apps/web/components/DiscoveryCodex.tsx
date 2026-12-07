import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import {
  answerTier,
  roundRarity,
  type CareerTotals,
} from "@outlier/career-engine";
import { isObservatory } from "@outlier/game-engine";
import {
  canonicalEntity,
  hasContent,
  LEGACY_ENTITY_MAP,
  QUESTIONS,
  questionById,
} from "@outlier/question-engine";
import { normalize } from "@outlier/shared";
import type { Player } from "../lib/storage";
import { date } from "../lib/format";

const ranks = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Quasar",
  "Unranked",
];

export default function DiscoveryCodex({
  player,
  career,
  heading,
  go,
  hasFlight,
}: {
  player: Player;
  career: CareerTotals;
  heading: Ref<HTMLHeadingElement>;
  go: (screen: "home" | "mission") => void;
  hasFlight: boolean;
}) {
  const availableCount = new Set(
    QUESTIONS.flatMap((q) => q.answers.map((a) => a.id)),
  ).size;
  const sourceCategories = [
    ...new Set(QUESTIONS.map((q) => q.category)),
  ].sort();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rarity, setRarity] = useState("");
  const [ordered, setOrdered] = useState("newest");
  const [selected, setSelected] = useState<string | null>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const entries = useMemo(
    () =>
      Object.entries(player.discoveries)
        .filter(([, record]) => hasContent(record.contentVersion))
        .map(([id, record]) => {
          const question = questionById(
            record.questionId,
            record.contentVersion,
          );
          const answer = question.answers.find(
            (a) => a.id === (record.originalEntityId ?? id),
          )!;
          const best = career.discoveries[id] ?? 0;
          return {
            id,
            record,
            question,
            answer,
            best,
            tier: best ? answerTier(best) : "Unranked",
          };
        }),
    [player.discoveries, career.discoveries],
  );
  const active = entries.find((item) => item.id === selected);
  const filtered = entries
    .filter(
      (entry) =>
        (!category || entry.question.category === category) &&
        (!rarity || entry.tier === rarity) &&
        normalize(
          [
            entry.answer.name,
            ...entry.answer.aliases,
            entry.answer.description,
          ].join(" "),
        ).includes(normalize(search)),
    )
    .sort((a, b) =>
      ordered === "oldest"
        ? a.record.at - b.record.at
        : b.record.at - a.record.at,
    );
  useEffect(() => {
    if (selected) detailHeading.current?.focus();
    else if (opener.current)
      list.current
        ?.querySelector<HTMLButtonElement>(
          `[data-discovery="${CSS.escape(opener.current)}"]`,
        )
        ?.focus();
  }, [selected]);

  if (active) {
    const canonical = canonicalEntity(active.id);
    const matches = (canonical?.relationships ?? []).filter(
      (id) => player.discoveries[id],
    );
    const recorded =
      player.mission && player.mission.phase !== "complete"
        ? [player.mission, ...player.history]
        : player.history;
    const occurrences = recorded
      .flatMap((m) =>
        m.results
          .filter(
            (r) =>
              r.entityId &&
              (LEGACY_ENTITY_MAP[r.entityId] ?? r.entityId) === active.id,
          )
          .map((r) => ({
            when: r.at,
            id: m.id,
            score: r.score,
            tier: roundRarity(m, r),
            practice: isObservatory(m),
          })),
      )
      .slice(0, 8);
    return (
      <>
        <section className="interior voyager-interior codex-detail">
          <button
            className="text-button"
            onClick={() => {
              setSelected(null);
            }}
          >
            ← Back to Discovery Codex
          </button>
          <header className="voyager-heading">
            <p className="eyebrow">
              {active.question.category} · Discovery Codex
            </p>
            <h1 ref={detailHeading} tabIndex={-1}>
              {active.answer.name}
            </h1>
            {active.answer.description && <p>{active.answer.description}</p>}
          </header>
          <dl className="profile-vitals">
            <div>
              <dt>First recorded discovery</dt>
              <dd>{date(active.record.at)}</dd>
            </div>
            <div>
              <dt>Best recorded flagship rarity</dt>
              <dd>
                {active.best
                  ? `${active.tier} · ${active.best}`
                  : "No ranked result"}
              </dd>
            </div>
          </dl>
          <div className="voyager-split">
            <section>
              <h2>Discovery context</h2>
              <p>{active.question.prompt}</p>
              <p>{active.question.validity}</p>
              <a
                className="source"
                href={active.question.source.url}
                target="_blank"
                rel="noreferrer"
              >
                {active.question.source.title} ↗
              </a>
            </section>
            <section>
              <h2>Recent encounters</h2>
              {occurrences.map((entry) => (
                <p className="plain-record" key={`${entry.id}/${entry.when}`}>
                  <span>{date(entry.when)}</span>
                  <strong>
                    {entry.practice
                      ? "Observatory"
                      : (entry.tier ?? "Unranked")}{" "}
                    · {entry.score}
                  </strong>
                </p>
              ))}
              {!occurrences.length && (
                <p>
                  Earlier encounters are represented by your first discovery
                  record.
                </p>
              )}
            </section>
          </div>
          {!!matches.length && (
            <section className="codex-related">
              <h2>Related discoveries</h2>
              <div className="button-row">
                {matches.map((id) => (
                  <button
                    key={id}
                    className="secondary"
                    onClick={() => setSelected(id)}
                  >
                    {canonicalEntity(id)?.name}
                  </button>
                ))}
              </div>
            </section>
          )}
        </section>
      </>
    );
  }

  return (
    <section className="interior voyager-interior codex-index">
      <header className="voyager-heading">
        <p className="eyebrow">Personal collection</p>
        <h1 ref={heading} tabIndex={-1}>
          Discovery <em>Codex</em>
        </h1>
        <p>
          {entries.length} of {availableCount.toLocaleString()} current answer
          identities catalogued.
        </p>
      </header>
      <div className="codex-controls">
        <label>
          Search discoveries
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name or alias"
          />
        </label>
        <label>
          Field of knowledge
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {sourceCategories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Best recorded rarity
          <select
            value={rarity}
            onChange={(event) => setRarity(event.target.value)}
          >
            <option value="">All rarity tiers</option>
            {ranks.map((rank) => (
              <option key={rank}>{rank}</option>
            ))}
          </select>
        </label>
        <label>
          Discovery chronology
          <select
            value={ordered}
            onChange={(event) => setOrdered(event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      <h2>
        {ordered === "newest" ? "Recent discoveries" : "Earliest discoveries"}
      </h2>
      <ul ref={list} className="codex-register">
        {filtered.map((entry) => (
          <li className="codex-entry" key={entry.id}>
            <button
              data-discovery={entry.id}
              onClick={() => {
                opener.current = entry.id;
                setSelected(entry.id);
              }}
            >
              <span className="codex-glyph" aria-hidden="true">
                ✦
              </span>
              <span>
                <strong>{entry.answer.name}</strong>
                <small>{entry.question.category}</small>
              </span>
              <span className="catalogue-meta">
                <strong>{entry.best ? entry.tier : "Unranked"}</strong>
                <small>{date(entry.record.at)}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </li>
        ))}
      </ul>
      {!entries.length ? (
        <div className="empty-state">
          <h2>Your first discovery is ahead.</h2>
          <p>A correct answer opens a source-backed entry in the collection.</p>
          <button
            className="secondary"
            onClick={() => go(hasFlight ? "mission" : "home")}
          >
            {hasFlight ? "Resume expedition" : "Return to Launch Control"} →
          </button>
        </div>
      ) : (
        !filtered.length && (
          <p className="empty-state" role="status">
            No discoveries match these coordinates.
          </p>
        )
      )}
    </section>
  );
}
