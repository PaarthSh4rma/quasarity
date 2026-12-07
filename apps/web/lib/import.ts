import { careerTotals, PATCHES, SHIPS } from "@outlier/career-engine";
import { careerEligible, totalScore, type Mission } from "@outlier/game-engine";
import { canonicalEntity } from "@outlier/question-engine";
import { preparePlayer, type Player } from "./storage";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

function checkArchive(player: Player) {
  const { archive, archivedMissions } = player.career;
  const categories = Object.values(archive.categories);
  const count = Object.keys(archivedMissions).length;
  const sum = (key: "faced" | "correct" | "ranked") =>
    categories.reduce((total, row) => total + row[key], 0);
  const tiers = Object.entries(archive.tiers);
  if (
    archive.flights + archive.observatory.flights > count ||
    archive.observatory.correct > 7 * archive.observatory.flights ||
    archive.correct > 7 * archive.flights ||
    archive.perfect > archive.flights ||
    archive.best > archive.propulsion ||
    archive.propulsion > archive.correct * 100 ||
    archive.correct !== sum("correct") ||
    sum("faced") !== archive.flights * 7 ||
    archive.quasar !== (archive.tiers.Quasar ?? 0) ||
    sum("ranked") !== tiers.reduce((total, [, value]) => total + value, 0) ||
    categories.some(
      (category) =>
        category.correct > category.faced ||
        category.ranked > category.correct ||
        category.rankedPoints > 100 * category.ranked ||
        Object.keys(category.discoveries).some((id) => !canonicalEntity(id)),
    ) ||
    Object.keys(archive.discoveries).some((id) => !canonicalEntity(id)) ||
    tiers.some(
      ([tier]) =>
        !["Common", "Uncommon", "Rare", "Epic", "Legendary", "Quasar"].includes(
          tier,
        ),
    )
  ) {
    throw new Error("Career aggregate totals are inconsistent.");
  }
}

function checkDaily(player: Player, flights: Map<string, Mission>) {
  for (const [day, record] of Object.entries(player.daily)) {
    if (!record) continue;
    const visible = player.history.filter(
      (flight) =>
        flight.challenge?.kind === "daily" && flight.challenge.day === day,
    );
    if (
      visible.length > record.completions ||
      visible.some((flight) => totalScore(flight) > record.best.score)
    )
      throw new Error(
        "An archived daily result conflicts with its completion history.",
      );
    for (const outcome of [record.first, record.best]) {
      const flight = flights.get(outcome.flightId);
      if (
        outcome.discoveries.some(
          (id) => player.discoveries[id]?.missionId !== outcome.flightId,
        ) ||
        (!flight &&
          !Object.hasOwn(player.career.archivedMissions, outcome.flightId)) ||
        (flight &&
          (flight.challenge?.kind !== "daily" ||
            flight.challenge.day !== day ||
            flight.phase !== "complete" ||
            totalScore(flight) !== outcome.score ||
            flight.results.filter((round) => round.verdict === "valid")
              .length !== outcome.correct ||
            flight.results.at(-1)?.at !== outcome.completedAt))
      )
        throw new Error("A daily score does not match its original flight.");
    }
    const initial = flights.get(record.first.flightId);
    if (initial?.challenge?.kind === "daily" && initial.challenge.replay)
      throw new Error("A daily replay was stored as the first completion.");
  }
  for (const flight of player.history)
    if (
      flight.challenge?.kind === "daily" &&
      !player.daily[flight.challenge.day]
    )
      throw new Error("A daily flight is missing its completion record.");
}

export function validateImportedPlayer(player: Player) {
  const flights = new Map(player.history.map((flight) => [flight.id, flight]));
  if (
    flights.size !== player.history.length ||
    player.history.some((flight) =>
      Object.hasOwn(player.career.archivedMissions, flight.id),
    )
  )
    throw new Error("Duplicate flight records.");
  if (player.mission?.phase === "complete") {
    const recorded = flights.get(player.mission.id);
    if (
      !recorded ||
      JSON.stringify(recorded) !== JSON.stringify(player.mission)
    )
      throw new Error("Current completed flight differs from its history.");
  } else if (player.mission && flights.has(player.mission.id)) {
    throw new Error("Active flight already appears in completed history.");
  }
  if (
    player.mission?.challenge?.kind === "daily" &&
    player.mission.phase !== "complete" &&
    player.mission.challenge.replay !==
      !!player.daily[player.mission.challenge.day]
  )
    throw new Error("Active daily attempt has inconsistent replay state.");
  checkArchive(player);
  checkDaily(player, flights);
  const stats = careerTotals(player.career, player.history);
  if (player.bestScore < stats.best)
    throw new Error("Best score is below the recorded career score.");
  const awards = { ...player.career.patches, ...player.career.unlockedShips };
  for (const definition of [...PATCHES, ...SHIPS]) {
    const earned = awards[definition.id];
    if (!earned) continue;
    const evidence = flights.get(earned.missionId);
    if (
      definition.id === "pathfinder" ||
      !definition.qualifies(stats) ||
      (evidence &&
        (!careerEligible(evidence) ||
          evidence.results.at(-1)?.at !== earned.earnedAt)) ||
      (!evidence &&
        !Object.hasOwn(player.career.archivedMissions, earned.missionId))
    )
      throw new Error(
        "An achievement or spacecraft unlock is missing valid evidence.",
      );
  }
  return player;
}

export async function readImport(file: Pick<File, "size" | "text">) {
  if (file.size < 2 || file.size > MAX_IMPORT_BYTES)
    throw new Error("Choose a QUASARITY JSON export up to 5 MiB.");
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text(), (key, value: unknown) => {
      if (key === "__proto__" || key === "prototype" || key === "constructor")
        throw new Error("Unsafe property");
      return value;
    });
  } catch {
    throw new Error(
      "The file is malformed JSON or contains unsupported properties.",
    );
  }
  try {
    return validateImportedPlayer(await preparePlayer(raw, true));
  } catch (error) {
    const message =
      error instanceof Error ? error.message.split("\n")[0].slice(0, 150) : "";
    throw new Error(`The export could not be validated. ${message}`);
  }
}
