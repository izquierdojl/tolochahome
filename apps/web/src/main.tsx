import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { App } from "./App.js";
import { temaInicial } from "./lib/tema.js";
import { aislarSesiones } from "./lib/sesion.js";

temaInicial();

const queryClient = new QueryClient();
aislarSesiones(queryClient);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
