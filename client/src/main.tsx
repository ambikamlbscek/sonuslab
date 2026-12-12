import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// SonusLab is entirely client-side: no server calls, no account, no network
// round-trips. Everything it needs lives in the browser.
createRoot(document.getElementById("root")!).render(<App />);
