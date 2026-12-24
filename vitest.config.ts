import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: ["tests/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: [
        "src/storage.ts",
        "src/recommendations.ts",
        "src/backup.ts",
        "src/metadata.ts",
        "src/models.ts",
        "src/security.ts",
        "src/statistics.ts",
        "src/themes.ts",
        "src/native/bridge.ts",
      ],
      thresholds: {
        statements: 63,
        branches: 52,
        functions: 56,
        lines: 65,
      },
    },
  },
})
