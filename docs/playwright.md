# End-to-End Testing with Playwright (Optional)

Playwright is **deliberately not part of the default template** — the built-in Vitest suite covers unit and component testing with zero browser downloads. Add Playwright only when your application has critical user flows worth testing in a real browser.

## Why it is optional

- **Footprint.** `@playwright/test` plus browser binaries is a large install; every template user should not pay for it by default.
- **Speed.** Unit tests with happy-dom run in milliseconds; browser tests are for integration-level confidence, not inner-loop development.
- **Separation of concerns.** Keep `pnpm check` (fast, always) as the default gate and run E2E separately.

## Adding Playwright

```bash
pnpm add -D @playwright/test
pnpm exec playwright install chromium # or `install` for all browsers
```

Add a script to `package.json`:

```json
{
  "scripts": {
    "test:e2e": "playwright test"
  }
}
```

## Minimal configuration

`playwright.config.ts` in the repository root. Add it to `tsconfig.node.json`'s `include` (next to `vite.config.ts` and `vitest.config.ts`) so `pnpm run typecheck` covers it — otherwise only oxlint lints the file:

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:5173" },
  webServer: {
    command: "pnpm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
```

## First test

`e2e/app.spec.ts` — a smoke test against the starter app:

```ts
import { expect, test } from "@playwright/test";

test("starter app renders its heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
```

Run it:

```bash
pnpm run test:e2e
```

## Keeping e2e specs out of the Vitest run

Vitest's default file patterns also match `*.spec.ts` files anywhere in the repository, so `pnpm test` (and therefore `pnpm check` and CI) collects the spec file above and **fails the run** — verified in both states: before `@playwright/test` is installed the import cannot be resolved, and after installation Playwright rejects `test()` being called outside its own runner ("Playwright Test did not expect test() to be called here").

Exclude the e2e directory in `vitest.config.ts`. Setting `exclude` replaces Vitest's built-in list, so keep those entries:

```ts
test: {
  environment: "happy-dom",
  setupFiles: ["./src/test/setup.ts"],
  exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
  // ...coverage configuration unchanged...
},
```

With the exclusion in place, `pnpm test` runs only the unit and component tests — verified passing with the spec file present.

## Interaction tests

The starter screen is static — it has no controls — so the smoke test above verifies rendering only. Once your app has interactive UI, drive it with the same role- and label-based locators (they double as accessibility checks):

```ts
import { expect, test } from "@playwright/test";

test("increments the counter", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("Count: 1")).toBeVisible();
});
```

## Running in CI (optional)

Keep the default CI workflow unchanged and add a **separate** workflow (e.g. `.github/workflows/e2e.yml`) that installs browsers and runs `pnpm run test:e2e` on pull requests to `main`. Pin its actions by SHA like the existing CI workflow, and keep its `permissions` minimal (`contents: read`).

## Guidance

- Test critical user journeys (sign-in, checkout, core navigation) — not implementation details; those belong in unit/component tests.
- Prefer role- and label-based locators (`getByRole`, `getByLabel`) so tests double as accessibility checks.
- Keep E2E suites small and fast; a flaky or slow E2E suite erodes trust faster than no E2E suite.
