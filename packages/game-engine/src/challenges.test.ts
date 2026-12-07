import { expect, it } from "vitest";
import {
  createChallengeMission,
  dailyDefinition,
  dailyPlan,
  decodeWormhole,
  encodeWormhole,
  parseMission,
  shiftDay,
  transition,
  roundToken,
  utcDay,
  verifyChallengePlan,
  wormholeId,
} from "./index";
import {
  FLAGSHIP_QUESTIONS,
  SUPERNOVA_QUESTIONS,
  SUPERNOVA_BUNDLE,
} from "@outlier/question-engine";

it("pins one ordered set of seven eligible questions across timezones", () => {
  const east = Date.parse("2026-12-09T00:10:00+05:30");
  const west = Date.parse("2026-12-08T10:40:00-08:00");
  const day = utcDay(east);
  expect(utcDay(west)).toBe(day);
  const a = dailyPlan(day);
  expect(a).toEqual(dailyPlan(utcDay(west)));
  expect(new Set(a.order).size).toBe(7);
  expect(
    a.order.every((id) => FLAGSHIP_QUESTIONS.some((q) => q.id === id)),
  ).toBe(true);
  expect(a.duration).toBe(25);
  expect(dailyDefinition(day).id).toBe("daily-1:2026-12-08");
});

it("keeps an active daily pinned across midnight and forms real Gregorian archive days", () => {
  const before = Date.parse("2028-02-29T23:59:58Z");
  const day = utcDay(before);
  expect(shiftDay(day, 1)).toBe("2028-03-01");
  expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
  expect(() => dailyPlan("2027-02-29")).toThrow();
  expect(() => dailyPlan("2026-12-06")).toThrow();
  const plan = dailyPlan(day);
  const original = createChallengeMission("test-daily", before, plan, {
    kind: "daily",
    day,
    id: dailyDefinition(day).id,
    replay: false,
  });
  const active = transition(original, { type: "start", at: before });
  const saved = transition(active, {
    type: "pass",
    at: before + 4000,
    token: roundToken(active),
  });
  expect(parseMission(saved).questionIds).toEqual(plan.order);
  expect(saved.challenge).toMatchObject({ day });
  expect(dailyDefinition(utcDay(before + 4000)).id).not.toBe(
    saved.challenge?.id,
  );
});

it("encodes a spoiler-free Wormhole and verifies the original historical rules", () => {
  const plan = verifyChallengePlan({
    version: 1,
    content: "content-3",
    checksum: SUPERNOVA_BUNDLE.checksum,
    rules: SUPERNOVA_BUNDLE.rulesetVersion,
    composition: SUPERNOVA_BUNDLE.compositionVersion,
    scoring: "editorial-1",
    mode: "explore",
    duration: 25,
    order: SUPERNOVA_QUESTIONS.filter((q) => q.rarity?.eligible)
      .slice(0, 7)
      .map((q) => q.id),
  });
  const descriptor = { plan, reference: { score: 100, correct: 1 } };
  const encoded = encodeWormhole(descriptor);
  const decoded = decodeWormhole(encoded);
  expect(decoded).toEqual(descriptor);
  expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
  expect(Object.keys(decoded.plan)).toEqual([
    "version",
    "content",
    "checksum",
    "rules",
    "composition",
    "scoring",
    "mode",
    "duration",
    "order",
  ]);
  const mission = createChallengeMission("history-test", 1000, decoded.plan, {
    kind: "wormhole",
    id: wormholeId(decoded.plan),
    reference: decoded.reference,
  });
  expect(parseMission(mission).questionIds).toEqual(plan.order);
  expect(mission.contentVersion).toBe("content-3");
});

it("rejects oversized, malformed and incompatible challenges", () => {
  expect(() => decodeWormhole("a".repeat(2401))).toThrow(/invalid|long/i);
  expect(() => decodeWormhole("invalid<script>")).toThrow();
  expect(() => decodeWormhole("e30")).toThrow();
  const plan = dailyPlan("2026-12-08");
  expect(() =>
    verifyChallengePlan({ ...plan, checksum: "a".repeat(64) }),
  ).toThrow(/unsupported/);
  expect(() =>
    verifyChallengePlan({
      ...plan,
      order: [plan.order[0], ...plan.order.slice(0, 6)],
    }),
  ).toThrow(/Repeated/);
  expect(() =>
    encodeWormhole({ plan, reference: { score: 700, correct: 0 } }),
  ).toThrow();
});
