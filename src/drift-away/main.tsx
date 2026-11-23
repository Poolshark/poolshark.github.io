import { createRoot } from "react-dom/client";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { DriftAway } from "./DriftAway";
import "./style.css";

createRoot(document.getElementById("root")!).render(<DriftAway />);
