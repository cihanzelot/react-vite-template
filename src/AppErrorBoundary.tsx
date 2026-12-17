import { ErrorBoundary, getErrorMessage, type FallbackProps } from "react-error-boundary";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

export interface AppErrorBoundaryProps {
  children: ReactNode;
  /** Notified when the boundary catches an error — wire your error-reporting service here. */
  onError?: ComponentProps<typeof ErrorBoundary>["onError"];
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
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8 text-center"
      role="alert"
    >
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold text-gray-900">
        Something went wrong
      </h1>
      <p className="mt-4 text-gray-600">An unexpected error occurred while rendering the app.</p>
      {import.meta.env.DEV && (
        <pre className="mt-4 max-w-xl overflow-auto text-left text-sm text-red-700">
          {getErrorMessage(error)}
        </pre>
      )}
      <button
        className="mt-6 rounded bg-gray-900 px-4 py-2 text-white"
        type="button"
        onClick={resetErrorBoundary}
      >
        Try again
      </button>
    </div>
  );
}

export function AppErrorBoundary({ children, onError, onReset }: AppErrorBoundaryProps) {
  return (
    <ErrorBoundary
      {...(onError ? { onError } : {})}
      {...(onReset ? { onReset } : {})}
      fallbackRender={(props) => <ErrorFallback {...props} />}
    >
      {children}
    </ErrorBoundary>
  );
}
