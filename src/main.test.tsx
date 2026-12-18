import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// react-dom/client is mocked so importing the entry module is observable
// without mounting a real React tree; the behavior under test is the entry's
// own contract (mount into #app, or fail fast when it is missing).
const renderMock = vi.fn<() => void>();
const createRootMock = vi.fn<(element: HTMLElement) => { render: () => void }>(() => ({
  render: renderMock,
}));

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

  it("throws when the #app root element is missing", async () => {
    document.body.innerHTML = "";

    await expect(import("@/main")).rejects.toThrow("Root element #app not found");
  });
});
