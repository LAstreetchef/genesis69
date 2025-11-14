// Import polyfills FIRST
import "./polyfills";

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// v2.1.0 - Decimal conversion fix for SPL token burns
createRoot(document.getElementById("root")!).render(<App />);
