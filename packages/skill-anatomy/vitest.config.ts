// packages/skill-anatomy/vitest.config.ts
import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    pool: "forks",
    maxWorkers: 1,
    fileParallelism: false,
    maxConcurrency: 2,
    testTimeout: 20000,
    include: ["src/**/__tests__/**/*.test.ts"],
  },
});
