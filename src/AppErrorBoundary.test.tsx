import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppErrorBoundary, type AppErrorBoundaryProps } from "@/AppErrorBoundary";

type OnErrorCallback = NonNullable<AppErrorBoundaryProps["onError"]>;
type OnResetCallback = NonNullable<AppErrorBoundaryProps["onReset"]>;

function makeThrowingChild() {
  const state = { throws: true };

  function Child() {
    if (state.throws) {
      throw new Error("Test boom");
    }
    return <p>Child rendered</p>;
  }

  return {
    Child,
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

  it("releases focus from the removed fallback after a successful retry", async () => {
    const user = userEvent.setup();
    const { Child, stopThrowing } = makeThrowingChild();

    render(
      <AppErrorBoundary>
        <Child />
      </AppErrorBoundary>,
    );
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));

    stopThrowing();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Child rendered")).toBeInTheDocument();
    // The fallback (and its focused heading) is gone; focus must not stay
    // trapped on a removed element — it returns to the document body.
    expect(document.activeElement).toBe(document.body);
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

  it("calls onError with the thrown error when a child throws", () => {
    const onError = vi.fn<OnErrorCallback>();
    const { Child } = makeThrowingChild();

    render(
      <AppErrorBoundary onError={onError}>
        <Child />
      </AppErrorBoundary>,
    );

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.any(Object));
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
});
