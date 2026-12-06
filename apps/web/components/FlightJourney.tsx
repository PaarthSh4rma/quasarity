import { DESTINATIONS, destination } from "@outlier/scoring-engine";
import type { ShipId } from "@outlier/game-engine";
import Spacecraft from "./Spacecraft";

export function FlightJourney({
  score,
  max = 700,
  ship,
  practice = false,
}: {
  score: number;
  max?: number;
  ship: ShipId;
  practice?: boolean;
}) {
  const reached = destination(score);
  const next = DESTINATIONS.find((entry) => entry.threshold > score);
  return (
    <div className="flight-journey">
      <Spacecraft id={ship} />
      <div>
        <div
          className="flight-vector"
          role="progressbar"
          aria-label={practice ? "Practice points" : "Flight propulsion"}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={score}
          aria-valuetext={
            practice
              ? `${score} of ${max} practice points`
              : `${score} of ${max} propulsion. ${reached.name}.`
          }
        >
          <i style={{ width: `${(score / max) * 100}%` }} />
        </div>
        <div className="vector-legend">
          <strong>{practice ? "Observatory" : reached.name}</strong>
          {!practice && next && (
            <small>
              {next.threshold - score} to {next.name}
            </small>
          )}
          {!practice && !next && <small>Flight route complete</small>}
        </div>
      </div>
    </div>
  );
}
