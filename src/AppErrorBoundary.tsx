import {
  ErrorBoundary,
  getErrorMessage,
  type FallbackProps,
  type OnErrorCallback,
} from "react-error-boundary";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

export interface AppErrorBoundaryProps {
  children: ReactNode;
  /** Notified when the boundary catches an error — wire your error-reporting service here. */
  onError?: OnErrorCallback;
  /** Notified when the boundary is reset (e.g. "Try again" pressed) — e.g. to clear state tied to the failed render. */
  onReset?: NonNullable<ComponentProps<typeof ErrorBoundary>["onReset"]>;
}

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move keyboard focus to the fallback heading so users are not left
  // behind on the removed app UI (see docs/accessibility.md).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    // Dark-mode counterparts use Tailwind v4's default `dark:` variant
    // (prefers-color-scheme) — no configuration needed. Contrast pairs stay
    // WCAG AA compliant in both schemes (e.g. gray-400 on gray-950 ≈ 6.6:1).
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8 text-center dark:bg-gray-950">
      {/* role="alert" is scoped to the message only: an alert is an assertive,
          atomic live region, so keeping the interactive controls and the DEV
          stack trace out of it prevents screen readers from reading them as
          part of the announcement. Keyboard focus still moves to the heading
          inside the region (see the effect above). */}
      <div role="alert">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl font-bold text-gray-900 dark:text-gray-100"
        >
          Something went wrong
        </h1>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          An unexpected error occurred while rendering the app.
        </p>
      </div>
      {import.meta.env.DEV && (
        <pre className="mt-4 max-w-xl overflow-auto text-left text-sm text-red-700 dark:text-red-400">
          {getErrorMessage(error)}
        </pre>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          className="cursor-pointer rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200 dark:focus-visible:outline-gray-100"
          type="button"
          onClick={resetErrorBoundary}
        >
          Try again
        </button>
        {/* Escape hatch for deterministic errors: retry re-renders the same
            children, so a persistent failure needs a fresh document. */}
        <button
          className="cursor-pointer rounded px-4 py-2 text-gray-700 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:focus-visible:outline-gray-100"
          type="button"
          onClick={() => {
            window.location.reload();
          }}
        >
          Reload the page
        </button>
      </div>
    </div>
  );
}

export function AppErrorBoundary({ children, onError, onReset }: AppErrorBoundaryProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  // Counts reset attempts, not successful recoveries: react-error-boundary
  // runs onReset before clearing its caught state, so a throwing onReset
  // callback keeps the fallback on screen while the counter still advances
  // (docs/error-handling.md). The focus effect stays inert during a failed
  // reset because the children are unmounted then (contentRef is null).
  const [resetCount, setResetCount] = useState(0);

  // After a reset, move keyboard focus into the restored view so users land on
  // the new app UI (see docs/accessibility.md). Skipped on initial mount.
  // Prefer the first heading inside the recovered content that is not hidden
  // from assistive technology — aria-hidden and hidden subtrees are skipped,
  // since focusing them would strand keyboard users exactly like no heading at
  // all. Screen readers announce the chosen heading, mirroring the fallback
  // heading. The wrapper is a plain block container with tabIndex=-1, so it is
  // focusable in every browser and serves as the fallback target when no usable
  // heading exists (a display:contents wrapper would not be: Chromium refuses
  // to focus those programmatically, verified).
  // This must run post-commit: react-error-boundary v6 unmounts the children
  // while the fallback is shown, so the ref is null during onReset.
  useEffect(() => {
    if (resetCount === 0) {
      return;
    }
    const content = contentRef.current;
    if (!content) {
      return;
    }
    const heading = Array.from(content.querySelectorAll<HTMLElement>("h1, h2, h3")).find(
      (candidate) => candidate.closest('[aria-hidden="true"], [hidden]') === null,
    );
    // React does not own the heading's tabIndex (children are arbitrary app
    // content), so write it imperatively once, then focus the target.
    const target = heading ?? content;
    target.tabIndex = -1;
    target.focus();
    // focus() silently no-ops on elements a real browser considers unfocusable
    // (e.g. display:none subtrees, which no DOM query here can detect). Fall
    // back to the wrapper so keyboard focus never lands on <body> — the
    // "user left behind" state this effect exists to prevent.
    if (document.activeElement !== target) {
      content.focus();
    }
  }, [resetCount]);

  return (
    <ErrorBoundary
      // Conditional spread, not onError={onError}: exactOptionalPropertyTypes
      // forbids passing an explicit `undefined` to an optional prop, so the
      // key must be omitted entirely when no callback is provided.
      {...(onError ? { onError } : {})}
      onReset={(details) => {
        setResetCount((count) => count + 1);
        onReset?.(details);
      }}
      fallbackRender={(props) => <ErrorFallback {...props} />}
    >
      <div ref={contentRef} tabIndex={-1}>
        {children}
      </div>
    </ErrorBoundary>
  );
}
