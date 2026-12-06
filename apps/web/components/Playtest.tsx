"use client";

import { useState, type FormEvent } from "react";
import type { Mission } from "@outlier/game-engine";
import { feedbackKinds, persistObservation } from "../lib/playtest";

export default function Playtest({
  mission,
  calibration,
}: {
  mission: Mission;
  calibration: boolean;
}) {
  const [status, setStatus] = useState("");
  const [kind, setKind] = useState<string>(feedbackKinds[0][0]);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      persistObservation(
        {
          contentVersion: mission.contentVersion,
          questionId: mission.questionIds[mission.index],
        },
        new FormData(event.currentTarget),
        calibration,
      );
      event.currentTarget.reset();
      setStatus("Observation saved on this device.");
    } catch {
      setStatus(
        "Add a note or both ratings, and check that device storage is available.",
      );
    }
  }
  return (
    <details className="playtest-panel" open={calibration || undefined}>
      <summary>
        {calibration ? "Record a first answer" : "Playtest feedback"}
      </summary>
      <form onSubmit={save}>
        {!calibration && (
          <label>
            Observation
            <select
              name="kind"
              value={kind}
              onChange={(event) => setKind(event.target.value)}
            >
              {feedbackKinds.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        {!calibration && kind === "ratings" && (
          <div className="button-row">
            <label>
              Enjoyment (1–5)
              <input name="enjoyment" type="number" min="1" max="5" required />
            </label>
            <label>
              Difficulty (1–5)
              <input name="difficulty" type="number" min="1" max="5" required />
            </label>
          </div>
        )}
        <label>
          {calibration ? "First answer you thought of" : "Notes"}
          <textarea
            name="note"
            maxLength={calibration ? 120 : 1000}
            required={calibration || kind !== "ratings"}
          />
        </label>
        <button type="submit" className="secondary">
          Save observation
        </button>
        <p role="status" className="fine-print">
          {status}
        </p>
      </form>
    </details>
  );
}
