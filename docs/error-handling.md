# Error Handling Deep Dive

Advanced error-handling material for Reactember: what the app-level boundary catches, reset and retry semantics, and stale-chunk recovery for code-split apps. The quick-start wiring lives in the README's "Error boundaries" section; accessibility expectations for the fallback are in [accessibility.md](accessibility.md).

## What a boundary catches — and what it does not

`AppErrorBoundary` (built on `react-error-boundary`) catches:

- **Caught:** errors during rendering, in lifecycle methods, and in constructors of child components.
- **Not caught:** event handlers, asynchronous code (`setTimeout`, promise callbacks), the boundary itself, or server-rendering errors. Handle those with `try`/`catch` or error state.

## Reset and retry semantics

The fallback's "Try again" button calls `resetErrorBoundary`, which re-renders the children. That recovers transient render errors, but it **cannot re-fetch a failed dynamic import** — React caches the rejected promise (and older browsers cache the module-map failure). Chunk failures are recovered by the reload path below.

One semantic worth knowing: `onReset` callbacks run **before** the boundary clears its caught state. A callback that throws therefore prevents the reset and the fallback stays on screen — keep reset callbacks (e.g. telemetry wiring) free of throwing code. A regression test pins this behavior in `src/AppErrorBoundary.test.tsx`.

If you need finer-grained control — `resetKeys` (auto-reset when keys change) or the `useErrorBoundary` hook — compose `ErrorBoundary` from `react-error-boundary` directly instead of using `AppErrorBoundary`.

## Stale chunks

When a deployment removes chunks that an open tab still references, dynamic imports fail with `Failed to fetch dynamically imported module`. The starter has no dynamic imports, so the template ships no recovery listener — but a failed lazy import still lands in `AppErrorBoundary`, so you get the fallback instead of a white screen.

For code splitting in your own app, pair `React.lazy` with `Suspense`, keeping the **boundary outside** the `Suspense` boundary so it also catches rejected chunk loads:

```tsx
<AppErrorBoundary>
  <Suspense fallback={<p>Loading…</p>}>
    <LazyPage />
  </Suspense>
</AppErrorBoundary>
```

To recover automatically from stale chunks, add a `vite:preloadError` listener to your app entry. The cooldown prevents reload loops when a chunk is permanently missing; corrupt stamps are treated as absent and future stamps (clock change) as stale, so recovery is never blocked forever:

```ts
const RELOAD_KEY = "vite-preload-reload";
const COOLDOWN_MS = 10_000;

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault(); // keep Vite from re-throwing the error
  const now = Date.now();
  const last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0;
  if (last > 0 && now - last >= 0 && now - last < COOLDOWN_MS) {
    return; // recently reloaded — don't loop
  }
  sessionStorage.setItem(RELOAD_KEY, String(now));
  window.location.reload();
});
```

Deployment notes (from the [Vite docs](https://vite.dev/guide/build#load-error-handling)): serve the HTML with `Cache-Control: no-cache` so users do not keep referencing deleted chunks, and optionally keep the previous deployment's chunks for a transition period. Browsers with retriable module loading can retry the import without a reload; the reload path remains the universal fallback.

## Verifying the cooldown end-to-end

After wiring the listener, verify in a real browser: temporarily add a `lazy()` import, run `pnpm build && pnpm preview`, delete one chunk from `dist/`, and load the page.

- **Session A (one tab):** triggering the failing import should reload exactly once; a second failure within 10 s must not reload (the boundary fallback shows instead). After 10 s, a further failure may reload again.
- **Session B (a new browser window — not a duplicated tab, which copies sessionStorage):** the failing import should reload again, proving the guard is scoped to the tab session.
