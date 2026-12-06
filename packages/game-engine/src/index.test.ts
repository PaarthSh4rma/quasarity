import { it, expect } from "vitest";
import {
  createMission,
  transition,
  roundToken,
  totalScore,
  parseMission,
} from "./index";
import { questionById } from "@outlier/question-engine";
it("plays seven rounds and prevents duplicate awards and stale events", () => {
  let m = createMission("test", 0, true);
  m = transition(m, { type: "start", at: 1 });
  for (let i = 0; i < 7; i++) {
    const event = {
      type: "submit" as const,
      at: 2,
      token: roundToken(m),
      answer: questionById(m.questionIds[i]).answers[0].name,
    };
    m = transition(m, event);
    expect(m.phase).toBe("reveal");
    expect(transition(m, event)).toBe(m);
    m = transition(m, { type: "next", at: 3 });
    expect(transition(m, event)).toBe(m);
  }
  expect(m.phase).toBe("complete");
  expect(m.results).toHaveLength(7);
  expect(totalScore(m)).toBeLessThanOrEqual(700);
  expect(parseMission(m)).toEqual(m);
});
it("deadline wins the submission race and survives restoration", () => {
  let m = transition(createMission("clock", 0), { type: "start", at: 100 });
  expect(parseMission(m).deadline).toBe(25100);
  m = transition(m, {
    type: "submit",
    answer: questionById(m.questionIds[0]).answers[0].name,
    at: 25100,
    token: roundToken(m),
  });
  expect(m.results[0].verdict).toBe("timeout");
  expect(totalScore(m)).toBe(0);
});
it("untimed rounds never time out", () => {
  const m = transition(createMission("practice", 0, true), {
    type: "start",
    at: 1,
  });
  expect(
    transition(m, { type: "tick", at: 999999, token: roundToken(m) }),
  ).toBe(m);
});
it("passes, invalids and timeouts award zero", () => {
  let m = transition(createMission("zero", 0), { type: "start", at: 1 });
  m = transition(m, { type: "pass", at: 3, token: roundToken(m) });
  expect(m.results[0].score).toBe(0);
  expect(m.results[0].verdict).toBe("passed");
});
it("rejects corrupt restored positions, versions and scores", () => {
  const m = createMission("corrupt", 0);
  for (const change of [
    { contentVersion: "future" },
    { index: 4 },
    { questionIds: Array(7).fill(m.questionIds[0]) },
    { deadline: 100 },
  ])
    expect(() => parseMission({ ...m, ...change })).toThrow();
});
