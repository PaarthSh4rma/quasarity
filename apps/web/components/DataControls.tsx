import { useRef, useState } from "react";
import { type useOffline } from "../lib/offline";
import { readImport } from "../lib/import";
import type { Player } from "../lib/storage";

export function OfflineControls({
  offline,
}: {
  offline: ReturnType<typeof useOffline>;
}) {
  return (
    <section className="setting-row" aria-labelledby="offline-heading">
      <div>
        <h2 id="offline-heading">Offline and installation</h2>
        <p role="status">
          {
            {
              unknown: "Checking offline availability.",
              unprepared: "This browser has not cached the full game.",
              preparing: "Preparing the game and current question bank.",
              ready:
                "Offline ready · Launch Control, Daily, Free Exploration and Observatory can reopen offline.",
              unavailable:
                "Offline preparation is unavailable in this browser context.",
            }[offline.state]
          }
        </p>
        <p>
          {offline.installed
            ? "You’re using the installed app."
            : offline.installationHelp}
        </p>
        {offline.message && !offline.waiting && (
          <p role="status">{offline.message}</p>
        )}
      </div>
      <div className="button-row">
        {(offline.state === "unprepared" || offline.state === "preparing") && (
          <button
            className="secondary"
            disabled={offline.state === "preparing"}
            onClick={() => void offline.prepare()}
          >
            Prepare offline play
          </button>
        )}
        {offline.state === "ready" && (
          <button className="secondary" onClick={() => void offline.check()}>
            Check for updates
          </button>
        )}
        {offline.canInstall && !offline.installed && (
          <button className="primary" onClick={() => void offline.install()}>
            Install QUASARITY
          </button>
        )}
      </div>
    </section>
  );
}

export function ImportControls({
  revision,
  disabled,
  replace,
}: {
  revision: number;
  disabled: boolean;
  replace: (player: Player, expectedRevision: number) => Promise<void>;
}) {
  const sequence = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{
    player: Player;
    revision: number;
    name: string;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);

  async function select(file: File) {
    const token = ++sequence.current;
    setWorking(true);
    setMessage("");
    setPreview(null);
    try {
      const player = await readImport(file);
      if (token === sequence.current)
        setPreview({ player, revision, name: file.name });
    } catch (error) {
      if (token === sequence.current)
        setMessage(
          error instanceof Error
            ? error.message
            : "This file could not be read.",
        );
    } finally {
      if (token === sequence.current) setWorking(false);
    }
  }

  async function confirm() {
    if (!preview) return;
    setWorking(true);
    try {
      await replace(preview.player, preview.revision);
      setPreview(null);
      setMessage("Imported flight data replaced the local save.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The replacement failed. Your local save is unchanged.",
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <section
      className="setting-row horizon-import"
      aria-labelledby="import-heading"
    >
      <div>
        <h2 id="import-heading">Import flight data</h2>
        <p>
          Review a QUASARITY JSON export before replacing this device’s
          progress. Imported records remain unverified.
        </p>
        {message && <p role="status">{message}</p>}
      </div>
      <div>
        <label htmlFor="flight-file">Choose a flight export</label>
        <input
          ref={fileInput}
          id="flight-file"
          type="file"
          accept=".json,application/json"
          disabled={disabled || working}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void select(file);
            event.target.value = "";
          }}
        />
        {working && <p role="status">Validating or saving flight data…</p>}
        {preview && (
          <div className="horizon-panel">
            <h3>Import preview</h3>
            <p>{preview.name}</p>
            <p>
              {preview.player.history.length} saved flights ·{" "}
              {Object.keys(preview.player.discoveries).length} discoveries ·{" "}
              {Object.keys(preview.player.daily).length} completed daily
              missions
            </p>
            <p>
              Best flagship score {preview.player.bestScore} · Ship{" "}
              {preview.player.selectedShip} ·{" "}
              {preview.player.mission &&
              preview.player.mission.phase !== "complete"
                ? "Flight in progress"
                : "No active flight"}
            </p>
            <p>
              Replacing your save removes the current local career. You can
              export it above first.
            </p>
            <div className="button-row">
              <button
                className="danger"
                disabled={disabled || working}
                onClick={() => void confirm()}
              >
                Replace local progress
              </button>
              <button
                className="secondary"
                disabled={working}
                onClick={() => {
                  setPreview(null);
                  fileInput.current?.focus();
                }}
              >
                Cancel import
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
