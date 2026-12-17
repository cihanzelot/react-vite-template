# Environment Variables

How to configure environment-driven settings in a Reactember app — conventions, typed access, and safety rules. Everything here is optional; the template ships with zero environment variables.

## File conventions

| File           | Committed? | Purpose                                                               |
| -------------- | ---------- | --------------------------------------------------------------------- |
| `.env`         | **No**     | Local environment configuration (gitignored)                          |
| `.env.local`   | **No**     | Local overrides for your machine (gitignored via `*.local`)           |
| `.env.example` | **Yes**    | Placeholder-only example of which variables exist — never real values |

Rules:

- **Never commit secrets.** `.env` and `.env.local` are gitignored; keep them that way.
- **Only `VITE_`-prefixed variables reach the browser.** Vite inlines `import.meta.env.VITE_*` values into the client bundle at build time. Anything without the prefix stays out of client code.
- **No secret ever belongs in a `VITE_` variable.** Whatever you prefix reaches every user who loads the page. Server-side secrets belong on your backend.
- When you introduce your first variable, add `.env.example` listing its name with a placeholder value, and document what it does.

## Typed access (no validation library needed)

Vite ships `vite/client` types, which this template already enables via `"types": ["vite/client"]` in `tsconfig.app.json`. Augment them for compile-time safety on your known variables:

```ts
// src/vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

Then read variables through the typed surface, and fail fast when one is missing — plain TypeScript is enough; no validation library required:

```ts
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
if (!apiBaseUrl) {
  throw new Error("VITE_API_BASE_URL is not set");
}
```

## Where to read variables

Read them at the point of use (or in one small module that owns configuration), not scattered through components. If several modules need the same value, a single `src/lib/env.ts`-style module that exports the validated values keeps the check in one place.
