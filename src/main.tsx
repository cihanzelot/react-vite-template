import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { App } from "@/App";
import { AppErrorBoundary } from "@/AppErrorBoundary";
import "@/index.css";

const rootElement = document.getElementById("app");
if (!rootElement) {
  throw new Error("Root element #app not found");
}

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
