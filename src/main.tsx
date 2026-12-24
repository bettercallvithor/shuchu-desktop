import React from "react";
import ReactDOM from "react-dom/client";
import App from "@/App";
import { preloadFirstLaunchPage } from "@/features/launch/preloadFirstLaunchPage";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/zen-kaku-gothic-new/700.css";
import "@fontsource/shippori-mincho/700.css";
import "@fontsource/shippori-mincho/latin-400.css";
import "@/styles/base.css";

preloadFirstLaunchPage().finally(() => {
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
