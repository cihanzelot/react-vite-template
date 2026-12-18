# Release Policy

How Reactember versions and ships releases. Reactember is a **GitHub template repository, not an npm package** — releases are annotated git tags (`v*`) plus GitHub Releases, and the format rules live in [CHANGELOG.md](../CHANGELOG.md).

## Versioning conventions

Reactember follows [Semantic Versioning](https://semver.org/):

- **Patch (`v1.0.x`)** — bug fixes and non-breaking maintenance: documentation corrections, lint-rule tweaks, test additions, dependency updates within their semver ranges.
- **Minor (`v1.x.0`)** — backward-compatible improvements: new optional workflows, new documentation guides, additive template features. Consumers need no action.
- **Major (`vx.0.0`)** — breaking changes: stack upgrades that alter configuration or conventions consumers must adopt. Requires migration notes in the release and CHANGELOG.

The `version` field in `package.json` tracks the latest released version; bump it in the same change that adds the CHANGELOG entry.

## Release process

1. Land all intended changes on `main` through pull requests; `main` is only updated by a human after review.
2. Update `CHANGELOG.md`: move the pending entries under a new `[x.y.z] - YYYY-MM-DD` heading (Keep a Changelog format).
3. Bump `version` in `package.json` to match the new tag.
4. Confirm CI is green on `main` (it runs `pnpm check:ci` — the full quality gate).
5. Create an annotated tag and push it: `git tag -a vx.y.z -m "Reactember vx.y.z"`, then `git push origin vx.y.z`.
6. Draft a GitHub Release from the tag, using the CHANGELOG entry as the release notes.

## Breaking changes

- Record them in the CHANGELOG (`Changed` / `Removed` sections) and in the GitHub Release body with concrete migration steps.
- Never ship a breaking change as a patch or minor release.
- Consumer impact is higher than for an npm package: template users copy the repository, so migration notes must be self-contained — file paths, config snippets, and before/after examples.

## Dependency updates

The update strategy lives in the README ("Updating dependencies") — the single source of truth. Highlights:

- Dependabot runs weekly for npm and GitHub Actions. Semver-major updates are blocked and handled manually in `chore/` branches; ignore rules also suppress major security fixes, so handle those by hand too.
- `oxc-transform-react` and `knip` are exact-pinned — bump them only per their documented procedures (the README's React Compiler section and the Updating dependencies notes).
- Do not upgrade a dependency solely to stay on the newest version. Upgrade when something needs it: a feature, a fix, or a security report.

## GitHub Actions SHA pins

Actions are pinned to full commit SHAs for supply-chain safety, and Dependabot proposes SHA updates weekly (it keeps the trailing version comments in sync). SHA-pinned actions receive no vulnerability alerts, so action security advisories need manual monitoring. When a SHA-update PR arrives: verify the version comment matches the release the SHA points to, let CI run, and merge like any other change.
