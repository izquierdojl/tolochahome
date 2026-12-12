import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, esApiError, type RespuestaSesion } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { Boton } from "../components/ui/Boton.js";
import { Campo } from "../components/ui/Campo.js";
import { Alerta } from "../components/ui/Alerta.js";

export function Registro() {
  const navegar = useNavigate();
  const iniciar = useAuthStore((s) => s.iniciar);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cerrado, setCerrado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCerrado(false);
    setEnviando(true);
    try {
      const sesion = await api<RespuestaSesion>("/api/v1/auth/registro", {
        method: "POST",
        body: { email, password },
      });
      iniciar(sesion);
      navegar("/", { replace: true });
    } catch (err) {
      if (esApiError(err) && err.status === 403) {
        // Registro cerrado en esta instancia: se informa y se ofrece el login.
        setCerrado(true);
      } else {
        setError(esApiError(err) ? err.mensaje : "No se pudo crear la cuenta");
      }
    } finally {
      setEnviando(false);
    }
  }

  if (cerrado) {
    return (
      <div className="mx-auto max-w-sm space-y-4 text-center">
        <h1 className="text-2xl font-bold">Registro cerrado</h1>
        <p className="text-muted">
          Esta instancia no admite nuevas cuentas. Si ya tienes una, puedes entrar con ella.
        </p>
        <Link to="/login" className="text-brand font-bold">
          Ir al login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Crear cuenta</h1>
      <form onSubmit={enviar} className="space-y-3">
        <label className="block">
          <span className="text-sm text-muted">Email</span>
          <Campo
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full"
          />
        </label>
        <label className="block">
          <span className="text-sm text-muted">Contraseña (mínimo 8 caracteres)</span>
          <Campo
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full"
          />
        </label>
        {error && <Alerta>{error}</Alerta>}
        <Boton type="submit" variante="primario" disabled={enviando} className="w-full">
          {enviando ? "Creando…" : "Crear cuenta"}
        </Boton>
      </form>
      <p className="text-sm text-muted">
        ¿Ya tienes cuenta? <Link to="/login" className="text-brand">Entrar</Link>
      </p>
    </div>
  );
}
