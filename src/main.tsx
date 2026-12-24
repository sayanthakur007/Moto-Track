import { StrictMode, startTransition } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { preloadFirstScreen } from "./pages/routes";

const root = createRoot(document.getElementById("root")!);

// As a transition, React does the first render in small slices, so early taps and scrolling stay responsive.
function start() {
  startTransition(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
}

// The page's own files normally arrive together with this one, so waiting for them skips the loading
// state altogether. On a slow connection the wait ends after a second and the loading state shows.
void Promise.race([preloadFirstScreen(window.location.pathname), new Promise((resolve) => setTimeout(resolve, 1000))]).then(start);
