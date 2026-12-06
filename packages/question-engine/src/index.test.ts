import { it, expect } from "vitest";
import { selectQuestions, questionById, randomFromSeed } from "./index";
it("is reproducible with seven unique and diverse rounds", () => {
  for (let i = 0; i < 200; i++) {
    const seed = String(i);
    const ids = selectQuestions(seed);
    expect(ids).toEqual(selectQuestions(seed));
    expect(new Set(ids).size).toBe(7);
    expect(new Set(ids.map((id) => questionById(id).category)).size).toBe(7);
  }
});
it("prioritizes unexposed questions within each category", () => {
  const first = selectQuestions("alpha");
  const second = selectQuestions("alpha", first);
  expect(second).not.toContain(
    first.find((id) => questionById(id).category === "Astronomy"),
  );
});
it("has stable random output", () => {
  const a = randomFromSeed("seed"),
    b = randomFromSeed("seed");
  for (let i = 0; i < 500; i++) {
    const r = a();
    expect(r).toBe(b());
    expect(r).toBeGreaterThanOrEqual(0);
    expect(r).toBeLessThan(1);
  }
});
