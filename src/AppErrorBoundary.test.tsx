import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "@/App";
import { AppErrorBoundary, type AppErrorBoundaryProps } from "@/AppErrorBoundary";

type OnErrorCallback = NonNullable<AppErrorBoundaryProps["onError"]>;
type OnResetCallback = NonNullable<AppErrorBoundaryProps["onReset"]>;

function makeThrowingChild() {
  const state = { throws: true };
  // A single stable Error instance so tests can assert onError received the
  // exact thrown value by identity.
  const thrownError = new Error("Test boom");

  function Child() {
    if (state.throws) {
      throw thrownError;
    }
    return <p>Child rendered</p>;
  }

  return {
    Child,
    thrownError,
    stopThrowing: () => {
      state.throws = false;
    },
  };
}

describe("AppErrorBoundary", () => {
  beforeEach(() => {
    // React logs errors caught by an error boundary in dev mode;
    // these tests trigger them on purpose — keep the output clean.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("renders children when nothing throws", () => {
    const { Child, stopThrowing } = makeThrowingChild();
    stopThrowing();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
  });

  it("shows an accessible fallback when a child throws", () => {
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeInTheDocument();
  });

  it("moves focus to the fallback heading when the boundary activates", () => {
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("focuses the recovered container when the restored view has no heading", async () => {
    const user = userEvent.setup();
    const { Child, stopThrowing } = makeThrowingChild();

    const { container } = render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));

    stopThrowing();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
    // No heading in the restored view, so focus falls back to the wrapper that
    // holds the restored app content.
    const recoveredContainer = container.querySelector('[tabindex="-1"]');
    expect(recoveredContainer).toBeInTheDocument();
    expect(document.activeElement).toBe(recoveredContainer);
    expect(recoveredContainer).toContainElement(screen.getByText("Child rendered"));
  });

  it("moves focus to the recovered heading after a successful retry", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const thrownError = new Error("Test boom");

    function ChildWithHeading() {
      if (state.throws) {
        throw thrownError;
      }
      return <h1>Recovered heading</h1>;
    }

    render(
      <AppErrorBoundary>
        <ChildWithHeading />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    const heading = screen.getByRole("heading", { level: 1, name: "Recovered heading" });
    expect(heading).toBeInTheDocument();
    // The first heading in the restored view receives focus so screen readers
    // announce it. The heading path takes precedence over the focusable
    // wrapper container, which is the no-heading fallback target.
    expect(document.activeElement).toBe(heading);
  });

  it("keeps focus on the body on initial mount when nothing throws", () => {
    const { Child, stopThrowing } = makeThrowingChild();
    stopThrowing();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
    // Locks the recoveryCount-zero guard in the focus effect: with no reset
    // yet, recoveryCount is 0 and the effect must skip focusing the recovered
    // container. If the guard (`if (recoveryCount === 0) return;`) is removed,
    // focus moves to the container on initial mount and this fails.
    expect(document.activeElement).toBe(document.body);
  });

  it("keeps focus on the recovered container across re-renders", async () => {
    const user = userEvent.setup();
    const { Child, stopThrowing } = makeThrowingChild();

    // Same children element across renders: exercises the compiler's
    // memoization cache (unchanged props).
    const children = <Child />;
    const { container, rerender } = render(<AppErrorBoundary>{children}</AppErrorBoundary>);

    stopThrowing();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    // Post-recovery the fallback is gone, so the recovered wrapper is the
    // only tabindex="-1" element and must hold focus.
    const recoveredContainer = container.querySelector('[tabindex="-1"]');
    expect(recoveredContainer).toBeInTheDocument();
    expect(document.activeElement).toBe(recoveredContainer);

    // Re-render with the same children element: the recovered wrapper must
    // not remount or move focus.
    rerender(<AppErrorBoundary>{children}</AppErrorBoundary>);

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
    expect(document.activeElement).toBe(recoveredContainer);
  });

  it("shows the thrown error in development", () => {
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByText(/Test boom/)).toBeInTheDocument();
  });

  it("hides the thrown error outside development", () => {
    vi.stubEnv("DEV", false);
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/Test boom/)).not.toBeInTheDocument();
  });

  it("renders the fallback for a non-Error throw", () => {
    // react-error-boundary v6's getErrorMessage returns string throws
    // verbatim, and for objects returns the `message` property only when it
    // is a string (it keys on that property, not on `instanceof Error`); any
    // other value yields `undefined`, so the DEV-only error display shows the
    // raw string here and an empty <pre> otherwise.
    function ThrowingStringChild(): never {
      throw "plain string boom";
    }

    render(
      <AppErrorBoundary>
        <ThrowingStringChild />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(screen.getByText("plain string boom")).toBeInTheDocument();
  });

  it("retry re-renders the children and removes the fallback", async () => {
    const user = userEvent.setup();
    const { Child, stopThrowing } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    stopThrowing();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reloads the page when the user presses 'Reload the page'", async () => {
    const user = userEvent.setup();
    const { Child } = makeThrowingChild();

    // Reload navigates away; spy so the click is observable without leaving
    // the test environment.
    const reload = vi.fn<() => void>();
    vi.spyOn(window.location, "reload").mockImplementation(reload);

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    await user.click(screen.getByRole("button", { name: "Reload the page" }));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("keeps showing the fallback when a retry throws again", async () => {
    const user = userEvent.setup();
    const onError = vi.fn<OnErrorCallback>();
    const { Child, thrownError } = makeThrowingChild();

    render(
      <AppErrorBoundary onError={onError}>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Do not call stopThrowing: the retry re-renders the child, which throws
    // again, so the boundary must catch the new error and re-show the fallback.
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeInTheDocument();

    // onError is re-notified per catch — once for the initial throw and once
    // for the re-throw after the retry — and the stable thrown instance is
    // forwarded by identity. The fallback heading must hold focus again after
    // the retry, since the click moved it to the "Try again" button.
    expect(onError).toHaveBeenCalledTimes(2);
    const secondCall = onError.mock.calls[1];
    expect(secondCall).toBeDefined();
    expect(secondCall?.[0]).toBe(thrownError);
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("calls onError with the thrown error when a child throws", () => {
    const onError = vi.fn<OnErrorCallback>();
    const { Child, thrownError } = makeThrowingChild();

    render(
      <AppErrorBoundary onError={onError}>
        <Child />
      </AppErrorBoundary>,
    );

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.any(Object));

    // The first argument must be the exact Error instance the child threw,
    // not a copy: react-error-boundary forwards componentDidCatch's error.
    const [firstCall] = onError.mock.calls;
    expect(firstCall).toBeDefined();
    expect(firstCall?.[0]).toBe(thrownError);
    // The second argument is React's ErrorInfo, forwarded verbatim by
    // react-error-boundary v6: it carries the component stack identifying
    // where the error was thrown.
    expect(firstCall?.[1]).toEqual(expect.objectContaining({ componentStack: expect.any(String) }));
  });

  it("calls onReset when the user retries", async () => {
    const user = userEvent.setup();
    const onReset = vi.fn<OnResetCallback>();
    const { Child, stopThrowing } = makeThrowingChild();

    render(
      <AppErrorBoundary onReset={onReset}>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    stopThrowing();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("re-renders correctly when props are unchanged or partially changed", () => {
    const { Child, stopThrowing } = makeThrowingChild();
    stopThrowing();

    // Same children element across renders: exercises the compiler's
    // memoization cache (unchanged props, and a changed callback).
    const children = <Child />;
    const { rerender } = render(<AppErrorBoundary>{children}</AppErrorBoundary>);

    rerender(<AppErrorBoundary>{children}</AppErrorBoundary>);
    expect(screen.getByText("Child rendered")).toBeInTheDocument();

    rerender(<AppErrorBoundary onError={vi.fn<OnErrorCallback>()}>{children}</AppErrorBoundary>);
    expect(screen.getByText("Child rendered")).toBeInTheDocument();
  });

  it("keeps the fallback intact when the boundary re-renders while caught", () => {
    const { Child } = makeThrowingChild();

    const { rerender } = render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Re-render with a fresh children element while the error is caught:
    // the fallback re-renders with unchanged error props.
    rerender(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("renders the real app inside the boundary without activating the fallback", () => {
    render(
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Your application starts here." }),
    ).toBeInTheDocument();
    expect(screen.getByText("Replace to build your app.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
