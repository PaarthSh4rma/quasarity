import { useState, type Ref } from "react";
import {
  FRONTIERS,
  PATCHES,
  SHIPS,
  frontierFor,
  shipUnlocked,
  type CareerTotals,
} from "@outlier/career-engine";
import {
  isObservatory,
  missionLabel,
  totalScore,
  type Mission,
  type ShipId,
} from "@outlier/game-engine";
import { BUNDLE } from "@outlier/question-engine";
import { destination } from "@outlier/scoring-engine";
import type { Player } from "../lib/storage";
import { date } from "../lib/format";
import Spacecraft from "./Spacecraft";

type ViewProps = {
  player: Player;
  career: CareerTotals;
  heading: Ref<HTMLHeadingElement>;
};
const coordinates = [
  [71, 306],
  [162, 239],
  [267, 265],
  [357, 158],
  [449, 185],
  [552, 82],
] as const;
const route =
  "M71 306C107 292 110 245 162 239S237 298 267 265 316 165 357 158 425 217 449 185 502 103 552 82";

function FrontierChart({
  current,
  selected,
}: {
  current: number;
  selected: number;
}) {
  return (
    <svg
      className="frontier-chart"
      viewBox="0 0 620 360"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="frontier-light" cx=".66" cy=".27" r=".76">
          <stop stopColor="#4b3c76" stopOpacity=".63" />
          <stop offset=".53" stopColor="#18263e" stopOpacity=".6" />
          <stop offset="1" stopColor="#0d1523" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="frontier-planet" cx=".36" cy=".25" r=".8">
          <stop stopColor="#92b7d2" />
          <stop offset=".56" stopColor="#405875" />
          <stop offset="1" stopColor="#1a243a" />
        </radialGradient>
        <radialGradient id="frontier-quasar" cx=".44" cy=".35" r=".72">
          <stop stopColor="#f5e2ff" />
          <stop offset=".31" stopColor="#b396f1" />
          <stop offset="1" stopColor="#373366" />
        </radialGradient>
      </defs>
      <rect width="620" height="360" fill="url(#frontier-light)" />
      <g fill="none" stroke="#52617b" opacity=".36">
        <ellipse
          cx="331"
          cy="200"
          rx="297"
          ry="119"
          transform="rotate(-16 331 200)"
        />
        <ellipse
          cx="331"
          cy="200"
          rx="270"
          ry="93"
          transform="rotate(-16 331 200)"
          strokeDasharray="2 7"
        />
        <ellipse
          cx="331"
          cy="200"
          rx="248"
          ry="74"
          transform="rotate(-16 331 200)"
        />
        <path
          d="M0 72h620M0 144h620M0 216h620M0 288h620M103 0v360M206 0v360M310 0v360M413 0v360M516 0v360"
          strokeDasharray="1 10"
        />
      </g>
      <g fill="#c8d8f2" opacity=".77">
        <circle cx="69" cy="97" r="1" />
        <circle cx="160" cy="158" r="1.8" />
        <circle cx="487" cy="65" r="1.5" />
        <circle cx="392" cy="106" r="1.45" />
        <circle cx="500" cy="268" r="1.4" />
        <circle cx="566" cy="231" r="1.7" />
        <circle cx="250" cy="77" r="1.7" />
        <circle cx="318" cy="315" r="1" />
        <circle cx="98" cy="201" r="1.7" />
        <circle cx="579" cy="145" r="1.6" />
        <circle cx="216" cy="303" r="1.3" />
        <circle cx="55" cy="253" r="1.65" />
      </g>
      <path
        d={route}
        pathLength="100"
        fill="none"
        stroke="#66799a"
        strokeDasharray="2 3"
        strokeWidth="1.6"
      />
      <path
        d={route}
        pathLength="100"
        fill="none"
        stroke="#cabaff"
        strokeWidth="2"
        strokeDasharray={`${[0, 20, 40, 60, 80, 100][current]} 100`}
      />
      {coordinates.map(([x, y], i) => (
        <g key={FRONTIERS[i].id}>
          {selected === i && (
            <circle
              cx={x}
              cy={y}
              r="28"
              fill="none"
              stroke="#a0eee6"
              strokeDasharray="2 4"
            />
          )}
          <circle
            cx={x}
            cy={y}
            r={i === 5 ? 14 : i === 0 ? 12 : 9}
            fill={`url(#${i === 5 ? "frontier-quasar" : "frontier-planet"})`}
            stroke={i <= current ? "#c8baff" : "#7d90a8"}
            strokeWidth={i === current ? 2 : 1}
          />
          {i === 5 && (
            <path
              d="M529 91 575 72m-26 25 6-29"
              stroke="#dacbfd"
              strokeWidth="1.3"
              opacity=".84"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

export function VoyagerAtlas({
  heading,
  career,
  player,
  onHistory,
}: ViewProps & { onHistory: () => void }) {
  const frontier = frontierFor(career.propulsion);
  const [inspected, setInspected] = useState<string | null>(null);
  const selected = FRONTIERS.find((f) => f.id === inspected) ?? frontier;
  const next = FRONTIERS[FRONTIERS.indexOf(frontier) + 1];
  return (
    <section className="interior voyager-interior">
      <header className="voyager-heading">
        <p className="eyebrow">Career navigation</p>
        <h1 ref={heading} tabIndex={-1}>
          Star <em>Atlas</em>
        </h1>
        <p>
          Chart new frontiers with propulsion earned on completed flagship
          flights.
        </p>
      </header>
      <div className="atlas-stage">
        <FrontierChart
          current={FRONTIERS.indexOf(frontier)}
          selected={FRONTIERS.indexOf(selected)}
        />
        <aside
          className="atlas-inspector"
          aria-label="Frontier details"
          aria-live="polite"
        >
          <p className="eyebrow">
            {selected === frontier
              ? "Current frontier"
              : selected.points <= career.propulsion
                ? "Charted frontier"
                : "Future frontier"}
          </p>
          <h2>{selected.name}</h2>
          <p>{selected.description}</p>
          <p className="atlas-requirement">
            {selected.points.toLocaleString()} career propulsion required
          </p>
          <dl className="receipt-list">
            <div>
              <dt>Total propulsion</dt>
              <dd>{career.propulsion.toLocaleString()}</dd>
            </div>
            {next && (
              <div>
                <dt>To {next.name}</dt>
                <dd>{(next.points - career.propulsion).toLocaleString()}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
      <ol className="frontier-stops" aria-label="Explore career frontiers">
        {FRONTIERS.map((f) => (
          <li key={f.id}>
            <button
              className="frontier-stop"
              aria-pressed={selected === f}
              data-charted={f.points <= career.propulsion}
              onClick={() => setInspected(f.id)}
            >
              <span className="frontier-marker" aria-hidden="true" />
              <strong>{f.name}</strong>
              <small>
                {f === frontier
                  ? "Current"
                  : f.points <= career.propulsion
                    ? "Charted"
                    : "Locked"}
              </small>
            </button>
          </li>
        ))}
      </ol>
      <div className="voyager-split">
        <div>
          <p className="eyebrow">Recent expeditions</p>
          {player.history
            .filter((m) => !isObservatory(m))
            .slice(0, 3)
            .map((m) => (
              <p className="plain-record" key={m.id}>
                {date(m.startedAt)}{" "}
                <strong>
                  {destination(totalScore(m)).name} · {totalScore(m)} points
                </strong>
              </p>
            ))}
          {!player.history.some((m) => !isObservatory(m)) && (
            <p>Complete a flagship expedition to chart your first record.</p>
          )}
        </div>
        <div>
          <p>
            Career frontiers are fictional milestones. The in-flight route has
            its own seven-round score.
          </p>
          <button className="secondary" onClick={onHistory}>
            View flight log <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function Hangar({
  player,
  heading,
  disabled,
  select,
}: ViewProps & {
  disabled: boolean;
  select: (ship: ShipId) => void;
}) {
  const [inspected, setInspected] = useState<ShipId | null>(null);
  const ship = SHIPS.find(
    (item) => item.id === (inspected ?? player.selectedShip),
  )!;
  const unlocked = shipUnlocked(player.career, ship.id);
  return (
    <section className="interior voyager-interior">
      <header className="voyager-heading">
        <p className="eyebrow">Spacecraft registry</p>
        <h1 ref={heading} tabIndex={-1}>
          The <em>Hangar</em>
        </h1>
        <p>
          Choose the vessel you fly. Every spacecraft follows the same flight
          and scoring rules.
        </p>
      </header>
      <div className="hangar-layout">
        <div className="hangar-manifest" aria-label="Spacecraft designs">
          {SHIPS.map((item) => (
            <button
              key={item.id}
              className="hangar-row"
              aria-pressed={item.id === ship.id}
              onClick={() => setInspected(item.id)}
            >
              <Spacecraft id={item.id} />
              <span>
                <strong>{item.name}</strong>
                <small>
                  {item.id === player.selectedShip
                    ? "Assigned"
                    : shipUnlocked(player.career, item.id)
                      ? "Available"
                      : "Locked"}
                </small>
              </span>
            </button>
          ))}
        </div>
        <div className="hangar-bay">
          <svg
            viewBox="0 0 500 330"
            aria-hidden="true"
            className="hangar-diagram"
          >
            <g fill="none" stroke="#788dab" opacity=".35">
              <path
                d="M12 165h476M250 10v310M50 38h400v256H50Z"
                strokeDasharray="2 6"
              />
              <ellipse cx="250" cy="165" rx="207" ry="136" />
              <ellipse
                cx="250"
                cy="165"
                rx="179"
                ry="111"
                strokeDasharray="2 8"
              />
              <path
                d="M50 57V38h19m362 0h19v19m0 218v19h-19m-362 0H50v-19"
                stroke="#a5f9ed"
                strokeWidth="2"
              />
            </g>
          </svg>
          <Spacecraft id={ship.id} />
          <div className="hangar-spec" aria-live="polite">
            <div>
              <p className="eyebrow">{ship.role}</p>
              <h2>{ship.name}</h2>
            </div>
            <div>
              <p>{ship.description}</p>
              <p className="fine-print">{ship.requirement}</p>
            </div>
            {player.selectedShip === ship.id ? (
              <span className="ship-status">Assigned spacecraft</span>
            ) : unlocked ? (
              <button
                className="primary"
                disabled={disabled}
                onClick={() => select(ship.id)}
              >
                Assign {ship.name}
              </button>
            ) : (
              <span className="ship-status">Locked</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PatchMark({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 56 56" className="patch-mark" aria-hidden="true">
      <path
        d={
          index % 3 === 0
            ? "M28 3 51 15v26L28 53 5 41V15Z"
            : index % 3 === 1
              ? "M28 3 51 25 44 48 12 48 5 25Z"
              : "M28 3 48 12 53 32 43 49H13L3 32 8 12Z"
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <ellipse
        cx="28"
        cy="28"
        rx="16"
        ry="7"
        transform={`rotate(${-20 - index * 3} 28 28)`}
        fill="none"
        stroke="currentColor"
        opacity=".65"
      />
      <path
        d="M28 12 31 25 45 28 31 31 28 44 25 31 11 28 25 25Z"
        fill="currentColor"
      />
      {index > 3 && (
        <circle cx="42" cy="15" r={index > 6 ? 2.5 : 1.5} fill="currentColor" />
      )}
    </svg>
  );
}

function recentScore(m: Mission) {
  return `${m.results.filter((r) => r.verdict === "valid").length}/7 correct · ${totalScore(m)} ${isObservatory(m) ? "practice points" : "propulsion"}`;
}

export function KnowledgeProfile({ heading, career, player }: ViewProps) {
  const [showPatches, setShowPatches] = useState(false);
  const categories = Object.keys(BUNDLE.manifest.categoryCounts).sort();
  return (
    <section className="interior voyager-interior">
      <header className="voyager-heading">
        <p className="eyebrow">Personal exploration record</p>
        <h1 ref={heading} tabIndex={-1}>
          Knowledge <em>profile</em>
        </h1>
        <p>
          See what you remember and how far your less obvious answers take you.
        </p>
      </header>
      <dl className="profile-vitals profile-five">
        <div>
          <dt>Flagship flights</dt>
          <dd>{career.flights.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Correct answers</dt>
          <dd>{career.correct.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Career propulsion</dt>
          <dd>{career.propulsion.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Best expedition</dt>
          <dd>
            {career.best} <small>/ 700</small>
          </dd>
        </div>
        <div>
          <dt>Distinct flagship finds</dt>
          <dd>{Object.keys(career.discoveries).length.toLocaleString()}</dd>
        </div>
      </dl>
      <section
        className="profile-subjects"
        aria-labelledby="subject-profile-title"
      >
        <h2 id="subject-profile-title">By subject</h2>
        <p className="fine-print">
          Questions faced include passes and timeouts. Mean rarity uses correct
          ranked answers only. Ten completed rounds are required before a
          subject is described as a strength.
        </p>
        <ul className="subject-list">
          {categories.map((category) => {
            const row = career.categories[category];
            const faced = row?.faced ?? 0;
            const correct = row?.correct ?? 0;
            const accuracy = faced ? Math.round((100 * correct) / faced) : 0;
            return (
              <li className="subject-row" key={category}>
                <div>
                  <h3>{category}</h3>
                  <span>
                    {faced < 10
                      ? "Limited sample"
                      : accuracy >= 75
                        ? "Local strength"
                        : "Recorded performance"}
                  </span>
                </div>
                <div className="subject-accuracy">
                  <span>
                    {correct}/{faced} correct{faced ? ` · ${accuracy}%` : ""}
                  </span>
                  <span className="subject-meter" aria-hidden="true">
                    <i style={{ width: `${accuracy}%` }} />
                  </span>
                </div>
                <p>
                  {row?.ranked
                    ? (row.rankedPoints / row.ranked).toFixed(1)
                    : "—"}{" "}
                  <small>mean rarity</small>
                </p>
                <p>
                  {Object.keys(row?.discoveries ?? {}).length}{" "}
                  <small>distinct finds</small>
                </p>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="voyager-split">
        <section>
          <h2>Recent performance</h2>
          {player.history.slice(0, 5).map((mission) => (
            <p className="plain-record" key={mission.id}>
              <span>
                {date(mission.startedAt)} · {missionLabel(mission)}
              </span>
              <strong>{recentScore(mission)}</strong>
            </p>
          ))}
          {player.history.length === 0 && (
            <p>Your completed flights will appear here.</p>
          )}
        </section>
        <section>
          <h2>Observatory practice</h2>
          <p>
            {career.observatory.flights} sessions · {career.observatory.correct}{" "}
            correct answers
          </p>
        </section>
      </div>
      <section className="mission-patches">
        <button
          type="button"
          className="secondary"
          aria-expanded={showPatches}
          aria-controls="patch-registry"
          onClick={() => setShowPatches(!showPatches)}
        >
          Mission patches{" "}
          <span aria-hidden="true">
            {Object.keys(player.career.patches).length}/{PATCHES.length}
          </span>
        </button>
        {showPatches && (
          <ul id="patch-registry" className="patch-list">
            {PATCHES.map((patch, index) => (
              <li
                data-earned={!!player.career.patches[patch.id]}
                key={patch.id}
              >
                <PatchMark index={index} />
                <div>
                  <h3>{patch.name}</h3>
                  <p>{patch.requirement}</p>
                </div>
                <strong>
                  {player.career.patches[patch.id] ? "Earned" : "Locked"}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
