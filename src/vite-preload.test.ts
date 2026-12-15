import { afterEach, describe, expect, it, vi } from "vitest";
import { markReload, shouldReload } from "@/vite-preload";

const RELOAD_KEY = "vite-preload-reload";

describe("vite-preload", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("allows a reload when no stamp exists", () => {
    expect(shouldReload(1_000_000)).toBe(true);
  });

  it("blocks a reload inside the cooldown window", () => {
    markReload(1_000_000);
    expect(shouldReload(1_009_999)).toBe(false);
  });

  it("allows a reload once the cooldown window has passed", () => {
    markReload(1_000_000);
    expect(shouldReload(1_010_000)).toBe(true);
  });

  it("treats a corrupted stamp as absent", () => {
    sessionStorage.setItem(RELOAD_KEY, "not-a-number");
    expect(shouldReload(1_000_000)).toBe(true);
  });

  it("treats a stamp from the future as stale so recovery is never blocked", () => {
    markReload(2_000_000);
    expect(shouldReload(1_000_000)).toBe(true);
  });

  it("still allows a reload and never throws when storage is unavailable", () => {
    let getItemCalls = 0;
    const blockedStorage = {
      getItem: () => {
        getItemCalls += 1;
        throw new Error("storage blocked");
      },
      setItem: () => {
        throw new Error("storage blocked");
      },
    };
    vi.stubGlobal("sessionStorage", blockedStorage);
    expect(shouldReload(1_000_000)).toBe(true);
    expect(getItemCalls).toBe(1); // the stub was actually consulted
    expect(() => markReload(1_000_000)).not.toThrow();
  });
});
