# Reactember

A minimal, modern, opinionated React foundation. It gives you a small, working baseline — React 19, Vite 8, strict TypeScript, Tailwind CSS v4, Vitest, and Oxc tooling — without imposing architecture on your app.

**Contents:** [Why this template?](#-why-this-template) · [Getting started](#-getting-started) · [Features](#-features) · [Tech stack](#-tech-stack) · [What's included?](#-whats-included) · [What's intentionally not included?](#-whats-intentionally-not-included) · [Why pnpm?](#-why-pnpm) · [Available commands](#-available-commands) · [Troubleshooting](#-troubleshooting) · [Testing](#-testing) · [Code quality](#-code-quality) · [React Compiler](#-react-compiler) · [Error boundaries](#-error-boundaries) · [Project structure](#-project-structure) · [Customizing the template](#-customizing-the-template) · [Updating dependencies](#-updating-dependencies) · [License](#-license)

## 💡 Why this template?

- **Small by design.** The baseline contains only what every project needs to run, test, and build. Everything else is yours to add when (and if) your app needs it.
- **Opinionated defaults.** Strict TypeScript, type-aware linting, reproducible toolchain versions locked by the committed `pnpm-lock.yaml`, and a single `pnpm check` command that covers lint, format, types, tests, and dead-code detection — with `pnpm check:ci` adding the coverage gate and a production build to match what CI runs.
- **Fast tooling.** The Oxc toolchain (oxlint + oxfmt) replaces the slower ESLint + Prettier setup, and Vite provides instant dev-server startup.
- **Easy to adopt.** Fork it, rename it, replace `src/App.tsx`, and start building.

## 🚀 Getting started

Prerequisites:

- Node.js **26.x** (any Node 26; major version pinned in `.nvmrc` and `engines.node`)
- pnpm **12.29.0** (pinned via `packageManager` in `package.json`)

Corepack is bundled with Node.js 26 but disabled by default (since Node 23). Enable it to get the pinned pnpm version automatically:

```bash
corepack enable
pnpm install
pnpm run dev
```

If you would rather not use Corepack, install the pinned pnpm version directly instead: `npm install -g pnpm@12.29.0`.

The dev server is available at `http://localhost:5173`.

Notes:

- `engines` + `.npmrc` (`engine-strict=true`) make pnpm fail fast on a Node/pnpm version mismatch.
- Install `node_modules` on the OS where you run the project — platform-specific native binaries (oxlint, oxfmt, esbuild, rolldown, oxc-transform-react) are not portable between Windows, WSL, and Linux. If you switch OS, delete `node_modules` and run `pnpm install` again.

### First five minutes

1. `corepack enable` and `pnpm install` — pinned toolchain, no global installs needed.
2. `pnpm run dev` — open http://localhost:5173 and see the starter screen.
3. Replace `src/App.tsx` with your own UI; the sample tests in `src/*.test.tsx` show the testing patterns.
4. Before committing, run `pnpm check`; before pushing, run `pnpm check:ci` (that is exactly what CI runs).
5. Need configuration? Read [docs/environment-variables.md](docs/environment-variables.md) before adding your first `.env`.

## ✨ Features

- React 19 with `React.StrictMode` and the React Compiler (experimental — automatic memoization)
- App-level error boundary (`react-error-boundary`), plus a documented `vite:preloadError` recovery pattern for code-split apps
- Vite 8 dev server and optimized production builds
- Strict TypeScript with a solution-style tsconfig (app + node projects)
- Tailwind CSS v4 via the `@tailwindcss/vite` plugin (CSS-first, no `tailwind.config.js`)
- Unit tests with Vitest, happy-dom, and Testing Library (plus jest-dom matchers)
- oxlint (type-aware) for linting and oxfmt for formatting
- knip to detect unused files, exports, and dependencies
- `@` path alias mapped to `src/` (Vite + tsconfig)
- pnpm with Node 26.x support and pnpm 12.29.0 pinned (`engines` + `engine-strict`)
- GitHub Actions CI running lint, format check, types, tests (with enforced coverage), dead-code detection (knip), and a production build as a single job

## 🛠 Tech stack

| Technology                  | Purpose                           |
| --------------------------- | --------------------------------- |
| React / react-dom           | UI library                        |
| Vite                        | Dev server and build tool         |
| TypeScript                  | Type safety (`strict: true`)      |
| Tailwind CSS                | Styling                           |
| Vitest                      | Unit testing                      |
| happy-dom                   | Browser environment for tests     |
| @testing-library/react      | Component testing helpers         |
| @testing-library/jest-dom   | DOM matchers for Vitest           |
| @testing-library/user-event | User-interaction tests            |
| react-error-boundary        | Error boundary component          |
| oxc-transform-react         | Native React Compiler (pinned)    |
| oxlint                      | Linting (type-aware)              |
| oxfmt                       | Code formatting                   |
| knip                        | Unused files/exports/dependencies |
| pnpm                        | Package manager                   |
| Node.js                     | Runtime                           |

Exact installed versions are locked in `pnpm-lock.yaml`; the semver ranges in `package.json` allow compatible updates.

## ✅ What's included?

- A working starter app: `src/main.tsx`, `src/App.tsx`, `src/AppErrorBoundary.tsx`, `src/index.css`
- Passing sample tests (`src/App.test.tsx`, `src/AppErrorBoundary.test.tsx`, `src/main.test.tsx`, `src/TestingPatterns.test.tsx`) and Vitest setup (`src/test/setup.ts`)
- Build/test config: `vite.config.ts`, `vitest.config.ts`, solution-style `tsconfig.json` (references `tsconfig.app.json` + `tsconfig.node.json`)
- Tooling config: `.oxlintrc.json`, `.oxfmtrc.json`, `knip.json`
- Environment pinning: `.nvmrc`, `.npmrc` (`engine-strict=true`), `packageManager` field
- GitHub Actions workflow (`.github/workflows/ci.yml`) and Dependabot config (`.github/dependabot.yml`)
- `docs/` guides for optional workflows: Playwright, environment variables, accessibility, error handling
- Editor and editor experience: `.editorconfig`, `.vscode/settings.json`, `.vscode/extensions.json` (recommended: Tailwind CSS IntelliSense, Vitest, EditorConfig, Oxc)
- `LICENSE` (MIT) and a `public/` folder with `favicon.svg`

## 🚫 What's intentionally not included?

The template deliberately does **not** include:

- **React Router** — no client-side routing
- **Redux / Zustand** — no state-management library
- **TanStack Query** — no server-state / data-fetching cache
- **Axios** — no HTTP client (native `fetch` is available)
- **Storybook** — no component workshop
- **Playwright** — no end-to-end test setup
- **UI framework** — no component library (plain Tailwind CSS only)
- **Authentication** — no auth or session handling
- **Backend** — no API, database, or server code
- **AGENT.md** — no tracked agent instructions; the `.gitignore` entry excludes it deliberately, so AI-agent operators keep operational rules in a local, untracked file

These are deliberately omitted to keep the foundation small. A minimal baseline is easier to understand, audit, and customize — and every one of the above (except AGENT.md, which is a local operator choice) can be added later with `pnpm add` once your application actually needs it.

## 📦 Why pnpm?

This template uses pnpm instead of npm for three reasons:

- **Fast, disk-efficient installs** — pnpm keeps packages in a global content-addressable store and hard-links them into `node_modules`, so installs are quick even when projects share dependencies.
- **Strict dependency model** — only explicitly declared dependencies are reachable from your code, which prevents silently relying on transitive ("phantom") packages.
- **Consistency** — the pnpm version is pinned via the `packageManager` field in `package.json` (picked up automatically by Corepack) and `engines`, so local development and CI always use the same version.

This template uses pnpm 12.29.0 and the repository is tested with pnpm. Switching to a different package manager is up to you, but pnpm is the supported one.

## ⌨️ Available commands

| Command                  | Description                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run dev`           | Start the Vite dev server                                                                                                    |
| `pnpm run build`         | Build for production into `dist/`                                                                                            |
| `pnpm run preview`       | Serve the production build locally                                                                                           |
| `pnpm run check`         | Run lint, format check, typecheck, tests, and knip                                                                           |
| `pnpm run check:ci`      | Full quality gate with coverage (lint, format, types, tests with coverage, knip, build) — matches what CI runs               |
| `pnpm run lint`          | Lint all project TypeScript files with oxlint (`src/` + config files; `node_modules`/`dist` ignored)                         |
| `pnpm run lint:fix`      | Lint all project TypeScript files with oxlint and auto-fix                                                                   |
| `pnpm run format`        | Format all project files with oxfmt (`node_modules`/`dist` ignored)                                                          |
| `pnpm run format:check`  | Fail on files that need formatting                                                                                           |
| `pnpm run typecheck`     | Type-check all projects with `tsc -b`                                                                                        |
| `pnpm run test`          | Run the test suite with Vitest                                                                                               |
| `pnpm run test:coverage` | Run the test suite with coverage (`@vitest/coverage-v8`); fails if coverage falls below the thresholds in `vitest.config.ts` |
| `pnpm run fix`           | `lint:fix` followed by `format`                                                                                              |
| `pnpm run knip`          | Detect unused files, exports, and dependencies                                                                               |
| `pnpm run audit`         | Run `pnpm audit` against the dependency tree for known vulnerability reports                                                 |

## 🧯 Troubleshooting

Common setup problems and their fixes. Version requirements are pinned in `.nvmrc`, `engines`, and `packageManager` (see [Getting started](#-getting-started)).

- **`pnpm install` fails with an engine mismatch** — the project requires Node.js 26.x and pnpm 12.29.0, and `engine-strict=true` makes a mismatch fail fast instead of warning. Check `node -v` and `pnpm -v`; switch Node with your version manager (`.nvmrc` is the reference) and pnpm via Corepack (`corepack enable` picks up the pinned version from `packageManager`).
- **Install fails or native binaries are missing after switching OS** — `node_modules` contains platform-specific native binaries (oxlint, oxfmt, rolldown, `oxc-transform-react`) and is not portable between Windows, WSL, and Linux. Delete `node_modules` and run `pnpm install` again on the new OS.
- **`pnpm install --frozen-lockfile` fails (lockfile out of date)** — `package.json` and `pnpm-lock.yaml` disagree (typically after editing dependencies by hand). Run plain `pnpm install`, review the `pnpm-lock.yaml` diff, and commit both files together. Never edit the lockfile by hand.
- **A check fails on code you did not touch** — usually a dependency drift within a semver range. Run `pnpm audit`, then `pnpm update` (within ranges) and re-run `pnpm check`; deliberate major upgrades follow the policy in [Updating dependencies](#-updating-dependencies).

## 🧪 Testing

- **Vitest** runs in the **happy-dom** environment (chosen for speed over `jsdom`; if a library needs richer browser behavior — e.g. certain media or canvas APIs — switch to `jsdom` with `pnpm add -D jsdom` and `environment: "jsdom"` in `vitest.config.ts`)
- **happy-dom v21** defaults disable CSS file loading and iframe page loading by default (SSRF prevention). To restore the old behavior, pass `{ enableCSSFileLoading: true, enableIframePageLoading: true }` as browser settings (e.g. `new Window({ settings })`)
- **@testing-library/react** for rendering and querying components
- **@testing-library/user-event** for realistic interaction tests — create one `userEvent.setup()` per test (see `src/AppErrorBoundary.test.tsx`)
- **@testing-library/jest-dom** adds DOM matchers (loaded via `src/test/setup.ts`, which also runs `cleanup` after each test)
- Coverage is enforced with `pnpm run test:coverage` — minimum thresholds (statements, branches, functions, lines) are set in `vitest.config.ts` and the run fails when they are not met

### Recommended patterns

`src/TestingPatterns.test.tsx` demonstrates two core patterns with zero template footprint (the example components live inside the test file):

- **Interactive tests:** drive state through real user interactions (`user.click` on role-based queries) and assert on the rendered output — never call handlers directly or assert internal state.
- **Asynchronous tests:** after a user action, await the outcome with `findBy*` (or `waitFor`); these poll until the element appears. Never pair interactions with fixed `setTimeout` delays — they are either flaky or slow.
- **Queries by accessible role/label first** (`getByRole`, `getByLabelText`), falling back to text or test ids only when nothing accessible exists.
- **One `userEvent.setup()` per test**, and rely on the setup file's automatic `cleanup` between tests.

```bash
pnpm run test
```

`src/App.test.tsx` contains a sample test you can use as a starting point. For optional end-to-end testing with Playwright, see [docs/playwright.md](docs/playwright.md).

## 🔍 Code quality

The template uses the **Oxc** toolchain instead of ESLint + Prettier:

- **oxlint** — type-aware linting with the `unicorn`, `typescript`, `oxc`, `react`, `jsx-a11y`, and `vitest` plugins (see `.oxlintrc.json`); the accessibility and lint-rule policy is documented in [docs/accessibility.md](docs/accessibility.md)
- **oxfmt** — code formatting (see `.oxfmtrc.json`)
- **knip** — detects unused files, exports, dependencies, and devDependencies

Both `knip.json` and `.oxfmtrc.json` are intentionally empty — knip and oxfmt run with their sensible defaults.

TypeScript runs in `strict` mode with additional strictness flags in the solution: `noUnusedLocals` and `noUnusedParameters` in `tsconfig.base.json`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, and `noFallthroughCasesInSwitch` in `tsconfig.app.json`.

Run all at once:

```bash
pnpm run check        # fast gate (no coverage): lint, format, types, tests, knip
pnpm run check:ci     # full gate with coverage + build — matches what CI runs
```

## ⚛️ React Compiler

The [React Compiler](https://react.dev/learn/react-compiler) optimizes components and hooks through automatic memoization — no `useMemo`, `useCallback`, or `memo` required. It is enabled in `vite.config.ts`:

```ts
react({ compiler: true });
```

### Compatibility matrix (single source of truth)

This table is the authoritative record of what versions work together. Other docs and config comments reference this section rather than restating these ranges.

| Package                | Version (policy)                  | Compatibility note                                                                                                        |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `react` / `react-dom`  | 19.x                              | The compiler targets React 19.                                                                                            |
| `vite`                 | 8.x                               | Build tool; the compiler runs through `@vitejs/plugin-react`.                                                             |
| `@vitejs/plugin-react` | 6.x                               | Exposes the `compiler: true` option and caps the `oxc-transform-react` peer range at `>=0.152.0 <0.157.0`.                |
| `oxc-transform-react`  | `0.156.0` (**exact pin**, no `^`) | Native Rust port of the compiler; must stay within the plugin's peer range. Newer releases exist but are outside the cap. |

### Why the native Oxc port instead of Babel

- **One toolchain.** The template already standardizes on Oxc (oxlint, oxfmt, Vite); `oxc-transform-react` keeps the compiler in the same family instead of adding a Babel dependency.
- **Speed.** The Rust port avoids Babel's transform overhead during dev and build.
- **Minimal footprint.** No `babel-plugin-react-compiler` dependency is introduced — consistent with the template's "avoid unnecessary dependencies" principle.

Trade-off: the native port is marked **experimental** by `@vitejs/plugin-react`, and its version is constrained by the plugin's peer range (see the matrix above).

### Diagnostic behavior (verified empirically, 2026-12-17)

Probed with a throwaway component during a production build:

- **Conditional hook calls** do **not** fail the production build — but `oxlint`'s `react/rules-of-hooks` (error level) catches them during `pnpm lint`, which `pnpm check` and `pnpm check:ci` run. Lint is the primary correctness gate for hook violations.
- **Props mutations** (direct write and array mutation) did not fail the build either.
- The compiler does run over every module in the build and under Vitest (the test config merges `vite.config.ts`), and `@vitejs/plugin-react` treats compiler diagnostics that prevent safe compilation as fatal — none were reproducible with the probes above, so rely on lint + tests + build as the gate rather than assuming the compiler rejects every violation.

### Upgrade procedure (checklist)

`oxc-transform-react` is exact-pinned because the plugin's peer range is narrow. Upgrade only as a unit:

1. Track [vitejs/vite-plugin-react#1437](https://github.com/vitejs/vite-plugin-react/issues/1437) for a plugin release that widens the peer range.
2. In one `chore/` branch, bump `@vitejs/plugin-react` and `oxc-transform-react` together; keep the exact pin (no `^`) and update the Dependabot ignore entry (its comment points back to this section).
3. Run `pnpm build` — production build with the compiler active.
4. Run `pnpm test:coverage` — the compiler also runs under Vitest.
5. Run `pnpm check:ci` — the full gate CI runs.
6. Inspect the build/test output for compiler diagnostics before merging.

### Limitations and opting out

- The feature is **experimental** upstream; expect edge-case diagnostics on unusual component shapes.
- The pin can lag the latest compiler release by design (peer range cap). That is intentional until the plugin widens the range.
- To opt out entirely: remove `compiler: true` from `vite.config.ts` and drop the dependency with `pnpm remove oxc-transform-react`. Nothing else in the template depends on it.

## 🛡️ Error boundaries

`src/AppErrorBoundary.tsx` wraps the app in `src/main.tsx` using `react-error-boundary`, so a render error shows an accessible fallback (`role="alert"`) instead of a blank screen. The fallback shows the thrown error's message only in development (`import.meta.env.DEV`).

Wire your error-reporting service through the boundary's optional `onError` prop (and clear related state through `onReset`) — no extra dependencies required:

```tsx
// In src/main.tsx — AppErrorBoundary wraps the app; pass callbacks to it.
<AppErrorBoundary
  onError={(error) => reportToYourErrorService(error)}
  onReset={() => {
    // Reset state that may have caused the error.
  }}
>
  <App />
</AppErrorBoundary>
```

Without callbacks, the boundary behaves exactly as before — the fallback renders and "Try again" resets it.

For what a boundary catches (and what it does not), reset and retry semantics, and stale-chunk recovery with the `vite:preloadError` pattern, see [docs/error-handling.md](docs/error-handling.md). Keyboard and screen-reader expectations for the fallback are covered in [docs/accessibility.md](docs/accessibility.md).

## 📁 Project structure

```
.
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions: single job running pnpm check:ci (includes the production build)
├── docs/                      # Optional-workflow guides (Playwright, env, a11y, errors)
├── public/
│   └── favicon.svg            # Static assets
├── src/
│   ├── test/
│   │   └── setup.ts           # Vitest setup (jest-dom matchers, cleanup)
│   ├── App.test.tsx           # Sample test
│   ├── App.tsx                # Starter app
│   ├── AppErrorBoundary.tsx   # App-level error boundary
│   ├── AppErrorBoundary.test.tsx
│   ├── main.test.tsx          # Entry guard (#app mount contract)
│   ├── TestingPatterns.test.tsx # Interaction + async pattern examples
│   ├── index.css              # Tailwind entry point
│   └── main.tsx               # React entry (StrictMode, error boundary)
├── index.html                 # HTML shell (title/description are placeholders)
├── knip.json                  # knip configuration
├── tsconfig.json              # Solution-style root (app + node references)
├── tsconfig.app.json          # App code (strict, `@/*` paths)
├── tsconfig.base.json         # Shared compiler options
├── tsconfig.node.json         # Config files (vite.config.ts, vitest.config.ts)
├── vite.config.ts             # React + Tailwind plugins, `@` alias
└── vitest.config.ts           # Merges vite.config.ts, happy-dom + setup file
```

The tree is abridged: `CHANGELOG.md`, `LICENSE`, `.editorconfig`, `.gitattributes`, `.npmrc`, `.nvmrc`, `.oxfmtrc.json`, and the GitHub issue/PR templates exist but are not listed.

The `@` alias points to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`):

```ts
import { App } from "@/App";
```

Organize `src/` however your app needs — the template only requires that entry and test files stay where the config expects them.

### Recommended app structure (optional)

A layout that scales well once your app outgrows the starter files. It is a suggestion, not a requirement — the template deliberately imposes no architecture:

```
src/
├── components/        # reusable UI building blocks
├── features/          # feature-scoped code (UI + logic together)
├── hooks/             # shared hooks
├── lib/               # utilities, integrations, configuration
├── types/             # shared type definitions
├── App.tsx
├── AppErrorBoundary.tsx
├── index.css
└── main.tsx
```

Adopt a folder only when it holds two or more files that genuinely belong together — empty directories are noise.

## 🎨 Customizing the template

1. Rename the package (`name` in `package.json`), point its `repository.url` at your own repository (it currently references the upstream template), and update the title/description in `index.html`.
2. Replace `src/App.tsx` with your application.
3. Add libraries with `pnpm add <package>` when your app needs them (routing, state management, data fetching, UI, E2E, etc.). Runtime libraries land in `dependencies`; build/test tooling belongs in `devDependencies` (`pnpm add -D`). Add each one only when something actually needs it — see "What's intentionally not included" above for what the template leaves out on purpose.
4. Keep `pnpm check` green locally and `pnpm check:ci` green before pushing (this is what CI runs).
5. Introduce configuration through environment variables following [docs/environment-variables.md](docs/environment-variables.md) (typed access, `.env` conventions, no secrets in client code).

## 🔄 Updating dependencies

- `pnpm update` — update dependencies within their semver ranges
- `pnpm update --latest` — jump to the latest major versions, then review breaking changes
- Dependabot checks for dependency version updates weekly (`.github/dependabot.yml`); security updates are triggered automatically when eligible vulnerability alerts are detected — but ignore rules apply to security updates too, so a fix that requires a major bump is suppressed and must be handled by hand. Major versions are bumped by hand in `chore/` branches (Dependabot blocks every semver-major update automatically)
- SHA-pinned GitHub Actions do not receive Dependabot vulnerability alerts — the weekly SHA-update PRs keep them current, but action security advisories need manual monitoring
- `oxc-transform-react` is exact-pinned: bump it only per the **React Compiler → Upgrade procedure** checklist above (single source of truth for the compatibility rules).
- `knip` is also exact-pinned, so Dependabot cannot propose updates for it — bump it deliberately in a `chore/` branch and run `pnpm knip` to confirm the dead-code report is unchanged.
- The Node.js major version (26.x) and the pnpm version are pinned in `engines`, `.nvmrc`, and the `packageManager` field. To change them, update all three together; Corepack will pick up the new pnpm version from `packageManager`.

## 📄 License

MIT — see [LICENSE](LICENSE). Use this template freely for personal or commercial projects.
