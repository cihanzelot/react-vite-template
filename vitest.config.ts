import { mergeConfig } from "vite";
// vite.config.ts must stay a plain config object (not a factory function):
// this file imports it as a value and merges it. If it ever becomes
// defineConfig(({ command }) => ...), update this file to match.
import viteConfig from "./vite.config.ts";
import { defineConfig } from "vitest/config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "happy-dom",
      setupFiles: ["./src/test/setup.ts"],
      coverage: {
        provider: "v8",
        reporter: ["text", "html"],
        include: ["src/**/*.{ts,tsx}"],
        // Vitest's default test include also picks up *.spec.* files, so they would
        // still run as tests — but they should not count against the coverage
        // thresholds, hence the exclusion here.
        exclude: ["src/main.tsx", "src/test/**", "**/*.test.*", "**/*.spec.*"],
        thresholds: {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90,
        },
      },
    },
  }),
);
