import { normalize } from "@outlier/shared";
export { normalize } from "@outlier/shared";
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
  q: Pick<Question, "answers"> &
    Partial<Pick<Question, "validationVersion" | "ambiguities">>,
  context?: {
    knownEntityIds: (
      normalized: string,
      entityType?: string,
    ) => ReadonlySet<string> | undefined;
  },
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
  const legacy = q.validationVersion === 1;
  let input = normalize(raw);
  if (
    !legacy &&
    q.answers.every((e) => e.type === "integer") &&
    /^\+?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?$/.test(raw.trim())
  ) {
    const numeric = Number(raw.trim().replace(/,/g, ""));
    if (Number.isSafeInteger(numeric)) input = String(numeric);
  }
  const exact = q.answers.filter((e) =>
    [e.name, ...e.aliases].some((n) => normalize(n) === input),
  );
  const declaredAmbiguity = !legacy
    ? q.ambiguities?.find((a) => a.alias === input)
    : undefined;
  if (declaredAmbiguity && exact.length)
    return {
      ...base,
      verdict: "ambiguous",
      candidates: declaredAmbiguity.entityIds,
      reason:
        "This name identifies multiple entities in this domain. Please be more specific.",
    };
  const types = new Set(q.answers.map((e) => e.type));
  const identities = !legacy
    ? context?.knownEntityIds(
        input,
        types.size === 1 ? q.answers[0].type : undefined,
      )
    : undefined;
  if (!legacy && exact.length > 0 && identities && identities.size > 1)
    return {
      ...base,
      verdict: "ambiguous",
      candidates: [...identities],
      reason:
        "This name identifies multiple entities in this domain, including names outside the answer set. Please be more specific.",
    };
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
  if (!legacy && identities?.size)
    return {
      ...base,
      reason:
        "That identifies a known entity outside this question’s verified answer set.",
    };
  // New content only accepts explicitly reviewed one-edit corrections. Historical content-1 keeps its original rules.
  // Long names only, one edit, same initial, one token count, no substring completion.
  const fuzzy =
    input.length >= 6
      ? q.answers.filter(
          (e) =>
            (legacy ||
              e.fuzzyAliases?.some((alias) => normalize(alias) === input)) &&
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
