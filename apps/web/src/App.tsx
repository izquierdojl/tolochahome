import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/AppShell.js";
import { useAuthStore } from "./stores/auth.js";
import { useSesionesTerminadas } from "./lib/sesion.js";
import { Home } from "./pages/Home.js";
import { Gestion } from "./pages/Gestion.js";
import { Feeds } from "./pages/Feeds.js";
import { Config } from "./pages/Config.js";
import { AcercaDe } from "./pages/AcercaDe.js";
import { Login } from "./pages/Login.js";
import { Registro } from "./pages/Registro.js";
import { Perfil } from "./pages/Perfil.js";
import { NotFound } from "./pages/NotFound.js";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const estado = useAuthStore((s) => s.estado);
  const ubicacion = useLocation();
  if (estado === "cargando") {
    return <div className="py-16 text-center text-muted">Cargando sesión…</div>;
  }
  if (estado !== "autenticada") {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }
  return children;
}

export function App() {
  // Al terminar una sesión se remonta todo: nada de lo que mostraba sigue montado.
  const sesion = useSesionesTerminadas();
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell key={sesion} />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route
            path="/gestion"
            element={
              <RequireAuth>
                <Gestion />
              </RequireAuth>
            }
          />
          <Route
            path="/feeds"
            element={
              <RequireAuth>
                <Feeds />
              </RequireAuth>
            }
          />
          <Route
            path="/config"
            element={
              <RequireAuth>
                <Config />
              </RequireAuth>
            }
          />
          <Route path="/acerca-de" element={<AcercaDe />} />
          <Route
            path="/perfil"
            element={
              <RequireAuth>
                <Perfil />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
