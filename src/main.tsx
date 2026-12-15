import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { App } from "@/App";
import { AppErrorBoundary } from "@/AppErrorBoundary";
import { markReload, shouldReload } from "@/vite-preload";
import "@/index.css";

const rootElement = document.getElementById("app");
if (!rootElement) {
  throw new Error("Root element #app not found");
}

// Stale-chunk recovery (Vite): when a deployment removes chunks that an open
// tab still references, dynamic imports fail. Reload at most once per cooldown
// window; the loop-safe decision logic lives in src/vite-preload.ts.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault(); // Keep Vite from re-throwing the error.
  const now = Date.now();
  if (!shouldReload(now)) {
    return;
  }
  markReload(now);
  window.location.reload();
});

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
