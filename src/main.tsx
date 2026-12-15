import { createRoot } from "react-dom/client";
import { inject } from "@vercel/analytics";
import App from "./App.tsx";
import "./index.css";

// Vercel Web Analytics (쿠키 없음). 대시보드에서 Analytics를 켜야 수집된다.
inject({ mode: import.meta.env.PROD ? "production" : "development" });

createRoot(document.getElementById("root")!).render(<App />);
