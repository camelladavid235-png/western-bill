import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import AdminApp from "./AdminApp";
import "./style.css";

const isAdmin = window.location.hash === "#/admin";

// Register Western Bill service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/western-bill/sw.js", {
        scope: "/western-bill/",
      })
      .catch((error) => {
        console.error("Service worker registration failed:", error);
      });
  });
}

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    {isAdmin ? <AdminApp /> : <App />}
  </React.StrictMode>
);
