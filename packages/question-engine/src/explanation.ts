import type { Entity, Question } from "@outlier/knowledge-schema";
import { canonicalEntity } from "./content";
export function answerExplanation(question: Question, answer: Entity): string {
  const p = question.parameters ?? {},
    a = answer.attributes,
    t = question.templateId ?? "";
  if (t === "geo.shared-border" && typeof p.country === "string")
    return `${canonicalEntity(p.country)?.name ?? p.country} lists ${answer.name} as a UN-member neighbour in its primary-territory record.`;
  if (
    t.startsWith("geo.") &&
    t.includes("capital") &&
    Array.isArray(a.capitals)
  )
    return `${answer.name} lists ${a.capitals.join(", ")} as its capital in this snapshot.`;
  if (t === "geo.name-length" && typeof a.commonName === "string")
    return `The source's common name “${a.commonName}” contains ${a.nameLength} letters when spaces and punctuation are ignored.`;
  if (t === "geo.initial" || t === "geo.regional-prefix")
    return `The source's common name is “${a.commonName}”, listed in ${a.region}.`;
  if (t === "geo.landlocked")
    return `${answer.name} is listed as landlocked, in ${a.region}.`;
  if (t === "chem.group")
    return `${answer.name} (${a.symbol}) is listed in group ${a.group}, period ${a.period}.`;
  if (t.startsWith("chem.") && t.includes("symbol"))
    return `${answer.name}'s symbol is ${a.symbol}; its atomic number is ${a.number} and its period is ${a.period}.`;
  if (typeof a.value === "number") {
    const value = a.value;
    if (
      t === "math.divisors" &&
      typeof p.number === "number" &&
      p.number % value === 0
    )
      return `${p.number} ÷ ${value} = ${p.number / value}, with no remainder.`;
    if (
      t === "math.prime-factors" &&
      typeof p.number === "number" &&
      p.number % value === 0
    )
      return `${value} is prime, and ${p.number} ÷ ${value} = ${p.number / value}.`;
    if (
      t === "math.common-divisors" &&
      typeof p.a === "number" &&
      typeof p.b === "number"
    )
      return `${p.a} ÷ ${value} = ${p.a / value}; ${p.b} ÷ ${value} = ${p.b / value}.`;
    if (t === "math.fibonacci")
      return `${value} appears in the Fibonacci sequence starting 1, 1, 2, with each subsequent term the sum of its two predecessors.`;
    if (t === "math.perfect-powers" && typeof p.exponent === "number") {
      const base = Math.round(value ** (1 / p.exponent));
      if (base ** p.exponent === value)
        return `${base} raised to power ${p.exponent} is ${value}.`;
    }
  }
  return answer.description;
}
