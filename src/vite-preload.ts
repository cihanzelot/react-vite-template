const RELOAD_KEY = "vite-preload-reload";
const RELOAD_COOLDOWN_MS = 10_000;

function readStamp(): number {
  try {
    const raw = sessionStorage.getItem(RELOAD_KEY);
    if (raw === null) {
      return 0;
    }
    const stamp = Number(raw);
    return Number.isFinite(stamp) ? stamp : 0;
  } catch {
    return 0;
  }
}

/**
 * Whether an automatic page reload is allowed by the stale-chunk cooldown.
 *
 * Blocked only when a valid, recent stamp exists. A stamp from the future
 * (clock change, tampered storage) or a corrupt stamp is treated as absent,
 * so a broken clock can never block recovery forever. When storage is
 * unavailable there is no cross-reload guard, and reloads are best effort.
 */
export function shouldReload(now: number): boolean {
  const elapsed = now - readStamp();
  if (elapsed >= 0 && elapsed < RELOAD_COOLDOWN_MS) {
    return false;
  }
  return true;
}

/**
 * Records the timestamp of a reload that is about to be performed. Best
 * effort: when storage is unavailable the caller reloads anyway.
 */
export function markReload(now: number): void {
  try {
    sessionStorage.setItem(RELOAD_KEY, String(now));
  } catch {
    // Nothing actionable — the reload proceeds regardless.
  }
}
