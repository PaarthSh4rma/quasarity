import { useState, type Ref } from "react";
import {
  DAILY_START,
  shiftDay,
  wormholeId,
  type Wormhole,
} from "@outlier/game-engine";
import type { Player } from "../lib/storage";

export function DailyArchive({
  heading,
  today,
  player,
  launch,
  disabled,
}: {
  heading: Ref<HTMLHeadingElement>;
  today: string;
  player: Player;
  launch: (day: string) => void;
  disabled: boolean;
}) {
  const [first, setFirst] = useState<string | null>(null);
  const through = first ?? today;
  const days =
    through >= DAILY_START
      ? Array.from({ length: 14 }, (_, index) =>
          shiftDay(through, -index),
        ).filter((day) => day >= DAILY_START)
      : [];
  return (
    <section className="interior voyager-interior">
      <header className="voyager-heading">
        <p className="eyebrow">UTC challenge archive</p>
        <h1 ref={heading} tabIndex={-1}>
          Daily <em>Expeditions</em>
        </h1>
        <p>
          Seven shared questions each UTC day. Replay any official mission from{" "}
          {DAILY_START}.
        </p>
      </header>
      {!days.length && (
        <p>
          No official mission is available for this device’s current UTC date.
        </p>
      )}
      <ol className="daily-list">
        {days.map((day) => {
          const record = player.daily[day];
          return (
            <li key={day}>
              <div>
                <strong>
                  <time dateTime={day}>{day}</time>
                  {day === today ? " · Today" : ""}
                </strong>
                <p>
                  {record
                    ? `Completed · First ${record.first.score}/700 · Best ${record.best.score}/700 · ${record.completions} completed`
                    : "Available · No completed attempts"}
                </p>
                {record && (
                  <p>
                    First attempt counted toward your career ·{" "}
                    {record.first.discoveries.length} new discoveries
                    {record.best.flightId !== record.first.flightId
                      ? ` · ${record.best.discoveries.length} on best replay`
                      : ""}
                  </p>
                )}
              </div>
              <button
                className={day === today ? "primary" : "secondary"}
                disabled={disabled}
                onClick={() => launch(day)}
              >
                {record ? "Replay" : "Open"} {day}
              </button>
            </li>
          );
        })}
      </ol>
      {days.length > 0 && (
        <div className="button-row">
          <button
            className="secondary"
            disabled={through === today}
            onClick={() =>
              setFirst(
                shiftDay(through, 14) >= today ? null : shiftDay(through, 14),
              )
            }
          >
            Newer missions
          </button>
          <button
            className="secondary"
            disabled={days.at(-1) === DAILY_START}
            onClick={() => setFirst(shiftDay(through, -14))}
          >
            Older missions
          </button>
        </div>
      )}
      <p className="fine-print">
        The local clock selects the date. Check the device’s UTC date if a
        mission appears early or late. A started mission keeps its date.
      </p>
    </section>
  );
}

export function WormholeView({
  heading,
  challenge,
  message,
  disabled,
  open,
  launch,
}: {
  heading: Ref<HTMLHeadingElement>;
  challenge: Wormhole | null;
  message: string;
  disabled: boolean;
  open: (input: string) => void;
  launch: (challenge: Wormhole) => void;
}) {
  const [input, setInput] = useState("");
  return (
    <section className="interior voyager-interior wormhole-view">
      <header className="voyager-heading">
        <p className="eyebrow">
          {challenge ? wormholeId(challenge.plan) : "Shared expeditions"}
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {challenge ? "Received " : "Open a "}
          <em>Wormhole</em>
        </h1>
        <p>
          Fly the same seven questions in the same order, then compare local
          flight results.
        </p>
      </header>
      {message && <p role="status">{message}</p>}
      {challenge && (
        <section className="horizon-panel">
          <h2>Shared result</h2>
          <p>
            {challenge.reference.score}/700 propulsion ·{" "}
            {challenge.reference.correct}/7 correct
          </p>
          <p>
            Unverified self-reported score ·{" "}
            {challenge.plan.duration
              ? `${challenge.plan.duration} seconds per question`
              : "Untimed"}{" "}
            · {challenge.plan.content}
          </p>
          <button
            className="primary"
            disabled={disabled}
            onClick={() => launch(challenge)}
          >
            Launch Wormhole
          </button>
        </section>
      )}
      <form
        className="horizon-panel"
        onSubmit={(event) => {
          event.preventDefault();
          open(input);
        }}
      >
        <label htmlFor="challenge-link">Wormhole link or code</label>
        <input
          id="challenge-link"
          maxLength={2600}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button className="secondary" disabled={!input.trim()}>
          Open challenge
        </button>
      </form>
    </section>
  );
}
