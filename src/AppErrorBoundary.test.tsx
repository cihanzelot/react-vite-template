import { StrictMode } from "react";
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

  it("keeps the message inside the alert region and the controls outside it", () => {
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );

    // An alert is an assertive, atomic live region: the announcement must
    // carry the message (heading + paragraph) but not the interactive
    // controls, which screen readers would read as part of it.
    const alert = screen.getByRole("alert");
    expect(alert).toContainElement(screen.getByRole("heading", { level: 1 }));
    expect(alert).not.toContainElement(screen.getByRole("button", { name: "Try again" }));
    expect(alert).not.toContainElement(screen.getByRole("button", { name: "Reload the page" }));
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

  it("skips aria-hidden headings when choosing the recovery focus target", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const thrownError = new Error("Test boom");

    function Child() {
      if (state.throws) {
        throw thrownError;
      }
      return (
        <>
          <h1 aria-hidden="true">Decorative heading</h1>
          <h2>Real heading</h2>
        </>
      );
    }

    const { container } = render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    // An aria-hidden heading is invisible to assistive technology, so focusing
    // it would strand keyboard users: focus must land on the first heading
    // that is not hidden from the accessibility tree.
    const realHeading = container.querySelector("h2");
    expect(realHeading).toBeInTheDocument();
    expect(document.activeElement).toBe(realHeading);
  });

  it("falls back to the recovered container when the heading cannot take focus", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const thrownError = new Error("Test boom");

    function Child() {
      if (state.throws) {
        throw thrownError;
      }
      return (
        <h1
          ref={(el) => {
            // Simulate a real browser refusing to focus an unfocusable heading
            // (e.g. one inside a display:none subtree): happy-dom has no
            // layout and focuses hidden elements, so neuter focus() on this
            // instance instead of reproducing the condition via CSS.
            if (el) {
              el.focus = () => {};
            }
          }}
        >
          Recovered heading
        </h1>
      );
    }

    const { container } = render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    // The heading focus no-op must not strand keyboard users on <body>: the
    // wrapper (already tabIndex=-1) takes focus instead.
    const recoveredContainer = container.querySelector('[tabindex="-1"]');
    expect(recoveredContainer).toBeInTheDocument();
    expect(document.activeElement).toBe(recoveredContainer);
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
    // Locks the resetCount-zero guard in the focus effect: with no reset
    // yet, resetCount is 0 and the effect must skip focusing the recovered
    // container. If the guard (`if (resetCount === 0) return;`) is removed,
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
    // react-error-boundary v6 notifies onReset with { reason, args } for
    // imperative resets: args carry whatever resetErrorBoundary was invoked
    // with (here, React's synthetic click event), and the payload includes
    // no error.
    const [call] = onReset.mock.calls;
    const details = call?.[0];
    expect(details?.reason).toBe("imperative-api");
    const args = details?.reason === "imperative-api" ? details.args : undefined;
    expect(args).toHaveLength(1);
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

  it("supports recovery, a second failure, and a second recovery", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const thrownError = new Error("Test boom");

    // The changing prop forces the child to re-execute on re-render: the
    // React Compiler memoizes unchanged props, so a nonce-free re-render
    // would skip the body that throws.
    function Child({ nonce }: { nonce: number }) {
      if (state.throws) {
        throw thrownError;
      }
      return <p>Child rendered {nonce}</p>;
    }

    const { rerender } = render(
      <AppErrorBoundary>
        <Child nonce={0} />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // First recovery.
    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Child rendered 0")).toBeInTheDocument();

    // Failure after a successful recovery: resetCount must exceed 1 —
    // a boolean flag would keep the fallback working but break the focus
    // effect that is keyed on the counter.
    state.throws = true;
    rerender(
      <AppErrorBoundary>
        <Child nonce={1} />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Second recovery: children render again and the fallback is gone.
    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Child rendered 1")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the fallback when the onReset callback throws", async () => {
    const user = userEvent.setup();
    const { Child, stopThrowing } = makeThrowingChild();
    const onReset = vi.fn<OnResetCallback>(() => {
      throw new Error("Reset callback failed");
    });

    render(
      <AppErrorBoundary onReset={onReset}>
        <Child />
      </AppErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    stopThrowing();
    // Pins react-error-boundary v6 semantics: onReset runs before the
    // boundary clears its caught state, so a throwing callback prevents the
    // reset and the fallback stays. Reset callbacks must not throw (see
    // docs/error-handling.md).
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Child rendered")).not.toBeInTheDocument();
  });

  it("renders an empty error display for an object without a string message", () => {
    // getErrorMessage keys on a string `message` property: an object whose
    // message is not a string yields undefined, so the DEV-only error display
    // renders an empty <pre> (complementing the string-throw test above).
    function ThrowingObjectChild(): never {
      throw { message: 42 };
    }

    const { container } = render(
      <AppErrorBoundary>
        <ThrowingObjectChild />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    const errorDisplay = container.querySelector("pre");
    expect(errorDisplay).not.toBeNull();
    expect(errorDisplay?.textContent).toBe("");
  });

  it("lets an inner boundary recover without activating the outer boundary", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const onErrorOuter = vi.fn<OnErrorCallback>();
    const onErrorInner = vi.fn<OnErrorCallback>();

    function Inner() {
      if (state.throws) {
        throw new Error("Inner boom");
      }
      return <p>Inner rendered</p>;
    }

    // Composition pattern documented in docs/error-handling.md: nested
    // boundaries isolate failures — the inner one catches and recovers on its
    // own while the outer boundary never activates.
    render(
      <AppErrorBoundary onError={onErrorOuter}>
        <AppErrorBoundary onError={onErrorInner}>
          <Inner />
        </AppErrorBoundary>
      </AppErrorBoundary>,
    );

    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(onErrorInner).toHaveBeenCalledTimes(1);
    expect(onErrorOuter).not.toHaveBeenCalled();

    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Inner rendered")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(onErrorOuter).not.toHaveBeenCalled();
  });

  it("keeps focus management correct under StrictMode", () => {
    const { Child } = makeThrowingChild();

    // StrictMode double-invokes effects on mount. The fallback focus effect
    // is idempotent, and the recovery effect's mount guard survives the
    // double mount (resetCount stays 0), so focus lands on the heading.
    render(
      <StrictMode>
        <AppErrorBoundary>
          <Child />
        </AppErrorBoundary>
      </StrictMode>,
    );

    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("keeps recovery focus management correct under StrictMode", async () => {
    const user = userEvent.setup();
    const state = { throws: true };
    const thrownError = new Error("Test boom");

    function Child() {
      if (state.throws) {
        throw thrownError;
      }
      return <h1>Recovered heading</h1>;
    }

    render(
      <StrictMode>
        <AppErrorBoundary>
          <Child />
        </AppErrorBoundary>
      </StrictMode>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    state.throws = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    // The activation test above only covers the mount path; this pins the
    // recovery path under StrictMode: after the reset, focus must land on the
    // recovered heading exactly as it does outside StrictMode.
    expect(
      screen.getByRole("heading", { level: 1, name: "Recovered heading" }),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });
});
