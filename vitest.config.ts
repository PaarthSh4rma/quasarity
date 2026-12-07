import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: {
    alias: Object.fromEntries(
      [
        "knowledge-schema",
        "answer-validator",
        "scoring-engine",
        "question-engine",
        "game-engine",
        "career-engine",
        "shared",
      ].map((name) => [
        `@outlier/${name}`,
        path.resolve(`packages/${name}/src/index.ts`),
      ]),
    ),
  },
  test: {
    setupFiles: ["./packages/question-engine/src/eager-content.ts"],
    include: [
      "packages/**/*.test.ts",
      "tests/integration/**/*.test.ts",
      "apps/web/lib/**/*.test.ts",
    ],
    coverage: { include: ["packages/**/*.ts"] },
  },
});
