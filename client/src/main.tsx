import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initBottomBarSync } from "./lib/bottomBarSync";
import { initLineGuard } from "./lib/lineGuard";

createRoot(document.getElementById("root")!).render(<App />);

initBottomBarSync();
initLineGuard((p) => p === "/");
