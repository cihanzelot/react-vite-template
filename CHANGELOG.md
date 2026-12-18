# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Reactember ships as a **GitHub template repository, not an npm package** — `"private": true` in `package.json` prevents accidental publication. Releases are annotated git tags (`v*`) plus GitHub Releases; the versioning conventions, release process, and maintenance policies are documented in [docs/releases.md](docs/releases.md).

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
