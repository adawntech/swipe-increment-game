import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./drivers/ui/App.tsx";
import "./styles.css";

const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error("index.html に id が root の要素がありません");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
