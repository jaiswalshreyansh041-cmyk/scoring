import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Scorer from "./scoring.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Scorer />
  </StrictMode>
);
