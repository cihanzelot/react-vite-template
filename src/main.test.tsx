import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// react-dom/client is mocked so importing the entry module is observable
// without mounting a real React tree; the behavior under test is the entry's
// own contract (mount into #app, or fail fast when it is missing).
const renderMock = vi.fn<(element: ReactNode) => void>();
const createRootMock = vi.fn<(element: HTMLElement) => { render: (element: ReactNode) => void }>(
  () => ({
    render: renderMock,
  }),
);

vi.doMock("react-dom/client", () => ({
  default: { createRoot: createRootMock },
}));

describe("main entry", () => {
  beforeEach(() => {
    // Fresh module evaluation per test so the entry's top-level guard re-runs.
    vi.resetModules();
    renderMock.mockClear();
    createRootMock.mockClear();
    document.body.innerHTML = '<div id="app"></div>';
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("mounts the app into the #app root element", async () => {
    await import("@/main");

    expect(createRootMock).toHaveBeenCalledWith(document.getElementById("app"));
    expect(renderMock).toHaveBeenCalledTimes(1);
  });

  it("renders the app inside StrictMode and the error boundary", async () => {
    // Import through the same (reset) module registry the entry uses below,
    // so component identity comparisons are against the entry's own instances.
    const { StrictMode } = await import("react");
    const { App } = await import("@/App");
    const { AppErrorBoundary } = await import("@/AppErrorBoundary");
    await import("@/main");

    // The entry's composition contract: StrictMode > AppErrorBoundary > App.
    const [tree] = renderMock.mock.calls[0] ?? [];
    expect(isValidElement(tree)).toBe(true);

    const root = tree as ReactElement<{ children: ReactNode }>;
    expect(root.type).toBe(StrictMode);

    const boundary = root.props.children as ReactElement<{ children: ReactNode }>;
    expect(isValidElement(boundary)).toBe(true);
    expect(boundary.type).toBe(AppErrorBoundary);

    const app = boundary.props.children as ReactElement;
    expect(isValidElement(app)).toBe(true);
    expect(app.type).toBe(App);
  });

  it("throws when the #app root element is missing", async () => {
    document.body.innerHTML = "";

    await expect(import("@/main")).rejects.toThrow("Root element #app not found");
  });
});
