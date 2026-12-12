import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.js";
import { Boton } from "../components/ui/Boton.js";

export function Perfil() {
  const usuario = useAuthStore((s) => s.usuario);
  const salir = useAuthStore((s) => s.salir);
  const navegar = useNavigate();

  async function cerrarSesion() {
    await salir();
    navegar("/login");
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Perfil</h1>
      <dl className="rounded-xl border border-line bg-surface-raised/60 p-4 shadow-sm">
        <dt className="text-muted text-sm">Email</dt>
        <dd>{usuario?.email}</dd>
      </dl>
      <Boton onClick={cerrarSesion} className="w-full">
        Cerrar sesión
      </Boton>
    </div>
  );
}
