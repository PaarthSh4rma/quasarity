import type { Entity } from "@outlier/knowledge-schema";
export const TIERS = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Outlier",
] as const;
export function rarityScore(answer: Entity, answers: Entity[]): number {
  if (answer.prominence === null) return 60;
  const ranks = [
    ...new Set(
      answers.map((a) => a.prominence).filter((v): v is number => v !== null),
    ),
  ].sort((a, b) => a - b);
  if (ranks.length < 2) return 60;
  const rank = ranks.indexOf(answer.prominence);
  return rank < 0 ? 60 : Math.round(20 + (80 * rank) / (ranks.length - 1));
}
export function rarityTier(score: number): (typeof TIERS)[number] {
  return TIERS[
    score < 36
      ? 0
      : score < 52
        ? 1
        : score < 68
          ? 2
          : score < 84
            ? 3
            : score < 96
              ? 4
              : 5
  ];
}
export const DESTINATIONS = [
  { name: "Earth orbit", threshold: 0 },
  { name: "The Moon", threshold: 100 },
  { name: "Mars", threshold: 200 },
  { name: "Asteroid belt", threshold: 300 },
  { name: "Jupiter", threshold: 400 },
  { name: "Saturn", threshold: 500 },
  { name: "Outer worlds", threshold: 600 },
  { name: "Interstellar space", threshold: 700 },
];
export function destination(score: number) {
  return (
    [...DESTINATIONS].reverse().find((d) => score >= d.threshold) ??
    DESTINATIONS[0]
  );
}
export function progress(score: number) {
  return Math.max(0, Math.min(1, score / 700));
}
// Neutral fallback has no justified rarity rank; do not display it as measured "Rare".
export function hasRarityEstimate(answer: Entity, answers: Entity[]): boolean {
  return (
    answer.prominence !== null &&
    new Set(answers.map((a) => a.prominence).filter((v) => v !== null)).size >=
      2
  );
}

export function rarityTierLabel(score: number, currentIdentity: boolean) {
  const tier = rarityTier(score);
  return currentIdentity && tier === "Outlier" ? "Quasar" : tier;
}
