# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Reactember ships as a **GitHub template repository, not an npm package** — `"private": true` in `package.json` prevents accidental publication. Releases are annotated git tags (`v*`) plus GitHub Releases; the versioning conventions, release process, and maintenance policies are documented in [docs/releases.md](docs/releases.md).

## [1.0.1] - 2026-12-18

Maintenance release: error-boundary hardening, documentation completions, and template-consumption verification. No breaking changes; the default technology stack is unchanged.

### Added

- Dark-mode counterparts for the error fallback (Tailwind v4 `dark:` variant via `prefers-color-scheme`)
- Weekly template-consumption verification workflow (`.github/workflows/template-check.yml`) proving a fresh template copy installs and passes the full quality gate
- Release policy guide (`docs/releases.md`): versioning conventions, release process, breaking-change handling, and SHA-pin maintenance
- README troubleshooting section (Node/pnpm version mismatches, native-binary portability, lockfile drift)

### Changed

- Error fallback: `role="alert"` scoped to the message only; retry controls and the DEV-only error details moved outside the live region
- Error-boundary recovery focus: skips `aria-hidden`/`hidden` headings and falls back to the content wrapper when a heading cannot take focus
- `recoveryCount` renamed to `resetCount` — it counts reset attempts, not successful recoveries
- `jsx-a11y/aria-role` lint rule promoted to error (catches invalid ARIA role values)
- Dependabot policy: single wildcard semver-major ignore rule; comments corrected to state that ignore rules also suppress major security fixes
- README: `src/main.test.tsx` listed in contents and structure tree, tree marked abridged, `repository.url` rename step added
- Playwright docs: documented the verified pitfall that e2e `*.spec.ts` files break `pnpm test` (with the `exclude` fix) and added an interaction-test pattern

### Fixed

- Error-boundary keyboard focus on recovery: focus lands on the restored view's first heading (real-browser safe, StrictMode-verified), with a "Reload the page" escape hatch for persistent failures

## [1.0.0] - 2026-12-17

Initial release of the Reactember starter template.

### Added

- React 19 starter with Vite 8, strict TypeScript (solution-style tsconfig), Tailwind CSS v4, and the Oxc toolchain (oxlint + oxfmt)
- App-level error boundary (`react-error-boundary`) with optional `onError`/`onReset` pass-through for wiring your own error reporting — no monitoring dependency required
- React Compiler via the native Oxc port, with a documented compatibility matrix and upgrade procedure
- Vitest + happy-dom + Testing Library with enforced coverage thresholds and interactive/async testing pattern examples
- knip dead-code detection and a single `pnpm check` / `pnpm check:ci` quality gate matching CI
- GitHub Actions CI with least-privilege permissions and SHA-pinned actions; weekly Dependabot with deliberate major-version gating
- pnpm pinned via `packageManager` + `engines` + `engine-strict`; Node 26.x
- Guides for optional workflows: Playwright (E2E), environment variables, accessibility, error handling and stale-chunk recovery
- Issue and pull request templates
