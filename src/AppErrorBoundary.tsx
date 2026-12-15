import { ErrorBoundary, getErrorMessage } from "react-error-boundary";
import type { ReactNode } from "react";

export function AppErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallbackRender={({ error, resetErrorBoundary }) => (
        <div
          className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8 text-center"
          role="alert"
        >
          <h1 className="text-3xl font-bold text-gray-900">Something went wrong</h1>
          <p className="mt-4 text-gray-600">
            An unexpected error occurred while rendering the app.
          </p>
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
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
