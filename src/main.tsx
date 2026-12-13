
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import AdminApp from "./AdminApp";
import "./style.css";

const isAdmin = window.location.hash === "#/admin";

if ("serviceWorker" in navigator) {
  let refreshing = false;
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(
        "/western-bill/sw.js",
        {
          scope: "/western-bill/",
          updateViaCache: "none",
        }
      );

      await registration.update();

      window.addEventListener("focus", () => {
        registration.update().catch(console.error);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
          registration.update().catch(console.error);
        }
      });
    } catch (error) {
      console.error("Service worker update failed:", error);
    }
  });
}

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    {isAdmin ? <AdminApp /> : <App />}
  </React.StrictMode>
);
