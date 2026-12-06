import type { Page } from "@playwright/test";
import bundle from "../../data/generated/content-4.json" with { type: "json" };

const chosen = [
  bundle.questions.find((q) => q.id === "geography.baltic-shores:baltic-sea")!,
  ...bundle.questions
    .filter((q) => q.rarity.eligible && q.category !== "Geography")
    .slice(0, 6),
];

const entities = new Map(bundle.entities.map((entity) => [entity.id, entity]));
const questionIds = chosen.map((question) => question.id);
export const firstQuestion = chosen[0].prompt;
export function answerFor(prompt: string, high = false) {
  const q = bundle.questions.find((question) => question.prompt === prompt)!;
  const ranked = q.answerIds
    .slice()
    .sort((a, b) => (q.priors[a] ?? 0) - (q.priors[b] ?? 0));
  return entities.get(high ? ranked.at(-1)! : ranked[0])!.name;
}

export async function installCareerFixture(page: Page) {
  const startedAt = Date.UTC(2026, 8, 12, 17);
  const history = Array.from({ length: 5 }, (_, index) => {
    const id = "review-flight-" + index;
    return {
      id,
      seed: id,
      contentVersion: bundle.version,
      contentChecksum: bundle.checksum,
      compositionVersion: bundle.compositionVersion,
      rulesetVersion: bundle.rulesetVersion,
      scoringVersion: bundle.scoringVersion,
      phase: "complete",
      mode: "explore",
      duration: null,
      questionIds,
      index: 6,
      deadline: null,
      startedAt: startedAt + index * 1000,
      results: chosen.map((q, offset) => {
        const entity = [...entities.values()].find(
          (e) => e.name === answerFor(q.prompt) && q.answerIds.includes(e.id),
        )!;
        return {
          questionId: q.id,
          verdict: "valid",
          answer: entity.name,
          entityId: entity.id,
          score: 20,
          method: "exact",
          reason: "Accepted qualified answer.",
          at: startedAt + index * 1000 + offset,
        };
      }),
    };
  }).reverse();
  const { results, id } = history.at(-1)!;
  const discoveries = Object.fromEntries(
    results.map((answer) => [
      answer.entityId,
      {
        questionId: answer.questionId,
        at: answer.at,
        missionId: id,
        contentVersion: bundle.version,
      },
    ]),
  );
  await page.evaluate(
    async (data) => {
      await new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("outlier-flight", 1);
        open.onerror = reject;
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("player", "readwrite");
          tx.objectStore("player").put(data, "current");
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = reject;
        };
      });
    },
    {
      schemaVersion: 2,
      revision: 2,
      settings: { untimed: true, reducedMotion: false },
      mission: null,
      history,
      discoveries,
      exposed: questionIds,
      bestScore: 140,
    },
  );
  await page.reload();
}
