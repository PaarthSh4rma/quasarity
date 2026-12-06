import type { Entity, Question } from "@outlier/knowledge-schema";
export type Validation = {
  verdict: "valid" | "invalid" | "ambiguous";
  entityId: string | null;
  matchedAnswer: string | null;
  method: "canonical" | "alias" | "fuzzy" | "none";
  confidence: number;
  candidates: string[];
  reason: string;
  scoreEligible: boolean;
};
export function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("en-US")
    .replace(/[’']/g, "")
    .replace(/[-‐‑–—]/g, " ")
    .replace(/[.,!?;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      diagonal = old;
    }
  }
  return row[b.length];
}
export function validateAnswer(
  raw: string,
  q: Pick<Question, "answers">,
): Validation {
  const base: Validation = {
    verdict: "invalid",
    entityId: null,
    matchedAnswer: null,
    method: "none",
    confidence: 0,
    candidates: [],
    reason: "That answer is outside this question’s verified set.",
    scoreEligible: false,
  };
  if (raw.length > 120 || !normalize(raw))
    return { ...base, reason: "Enter one answer, up to 120 characters." };
  const input = normalize(raw);
  const exact = q.answers.filter((e) =>
    [e.name, ...e.aliases].some((n) => normalize(n) === input),
  );
  const result = (e: Entity, method: Validation["method"]): Validation => ({
    ...base,
    verdict: "valid",
    entityId: e.id,
    matchedAnswer: e.name,
    method,
    confidence: method === "fuzzy" ? 0.9 : 1,
    reason:
      method === "fuzzy"
        ? "A conservative spelling correction matched this answer."
        : "Matched a verified answer.",
    scoreEligible: true,
  });
  if (exact.length > 1)
    return {
      ...base,
      verdict: "ambiguous",
      candidates: exact.map((e) => e.name),
      reason:
        "This name identifies more than one answer. Please be more specific.",
    };
  if (exact.length === 1)
    return result(
      exact[0],
      normalize(exact[0].name) === input ? "canonical" : "alias",
    );
  // Long names only, one edit, same initial, one token count, no substring completion.
  const fuzzy =
    input.length >= 6
      ? q.answers.filter((e) =>
          [e.name, ...e.aliases].some((name) => {
            const n = normalize(name);
            return (
              n.length >= 6 &&
              n[0] === input[0] &&
              n.split(" ").length === input.split(" ").length &&
              !n.includes(input) &&
              !input.includes(n) &&
              distance(input, n) === 1
            );
          }),
        )
      : [];
  if (fuzzy.length > 1)
    return {
      ...base,
      verdict: "ambiguous",
      candidates: fuzzy.map((e) => e.name),
      reason:
        "This spelling could identify multiple answers. Please be more specific.",
    };
  if (fuzzy.length === 1) return result(fuzzy[0], "fuzzy");
  return base;
}
