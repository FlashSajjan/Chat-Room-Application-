import "./polyfills"; // MUST BE FIRST
import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ChatApp from "./ChatApp";
import "bootstrap/dist/css/bootstrap.min.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ChatApp />
  </StrictMode>
);
