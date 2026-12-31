import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useSesion } from "../hooks/useSesion.js";
import { useTiempo } from "../hooks/useTiempo.js";
import { useCita } from "../hooks/useCita.js";
import { useEditarCiudad } from "../hooks/useCiudades.js";
import { usePopover } from "../hooks/usePopover.js";
import { useAuthStore } from "../stores/auth.js";
import { aplicarTema, leerTema, type Tema } from "../lib/tema.js";
import { condicion, claveIcono } from "../lib/tiempo.js";
import { PanelTiempo } from "./PanelTiempo.js";
import { PanelCita } from "./PanelCita.js";
import { AvisoGlobal } from "./AvisoGlobal.js";
import { BotonIcono, claseIcono } from "./ui/BotonIcono.js";
import {
  IconoAuto,
  IconoCita,
  IconoConfig,
  IconoFeeds,
  IconoGestion,
  IconoInfo,
  IconoLuna,
  IconoMenu,
  IconoSalir,
  IconoSol,
  IconoTiempo,
  IconoUsuario,
} from "./Iconos.js";

const ORDEN_TEMAS: Tema[] = ["auto", "light", "dark"];
const ICONO_TEMA = {
  auto: { icono: <IconoAuto />, etiqueta: "Tema automático" },
  light: { icono: <IconoSol />, etiqueta: "Tema claro" },
  dark: { icono: <IconoLuna />, etiqueta: "Tema oscuro" },
} as const;

/** Clases de los paneles emergentes anclados a la cabecera. */
const CLASE_PANEL =
  "aparecer absolute top-full z-30 mt-1 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface-raised p-3 shadow-md";

function claseFila(activo: boolean): string {
  return `flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left transition-colors hover:bg-surface-soft ${
    activo ? "font-bold text-brand" : "text-soft"
  }`;
}

export function AppShell() {
  const { estado } = useSesion();
  const salir = useAuthStore((s) => s.salir);
  const navegar = useNavigate();
  const [tema, setTema] = useState<Tema>(() => leerTema());
  const menu = usePopover();
  const panelTiempo = usePopover();
  const panelCita = usePopover();
  const cita = useCita().data;
  const tiempo = useTiempo();
  const editarCiudad = useEditarCiudad();
  const listaTiempo = tiempo.data ?? [];
  const tiempoPorDefecto = listaTiempo.find((t) => t.ciudad.porDefecto) ?? listaTiempo[0];
  const autenticada = estado === "autenticada";
  const tiempoAbierto = panelTiempo.abierto;
  const citaAbierta = panelCita.abierto;
  const cerrarTiempo = panelTiempo.cerrar;
  const cerrarCita = panelCita.cerrar;

  function siguienteTema() {
    const siguiente = ORDEN_TEMAS[(ORDEN_TEMAS.indexOf(tema) + 1) % ORDEN_TEMAS.length];
    setTema(siguiente);
    aplicarTema(siguiente);
  }

  useEffect(() => {
    if (!tiempoPorDefecto && tiempoAbierto) cerrarTiempo(false);
  }, [tiempoPorDefecto, tiempoAbierto, cerrarTiempo]);

  useEffect(() => {
    if (!cita && citaAbierta) cerrarCita(false);
  }, [cita, citaAbierta, cerrarCita]);

  async function cerrarSesion() {
    await salir();
    menu.cerrar(false);
    navegar("/login");
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-line">
        <nav aria-label="Principal" className="relative mx-auto flex max-w-5xl items-center gap-1 px-3 py-2 min-[360px]:px-4">
          {tiempoPorDefecto && (
            <button
              ref={panelTiempo.refBoton}
              type="button"
              onClick={() => {
                panelTiempo.setAbierto((v) => !v);
                panelCita.cerrar(false);
              }}
              aria-expanded={tiempoAbierto}
              aria-controls="panel-tiempo"
              aria-haspopup="dialog"
              title={`${condicion(tiempoPorDefecto.datos.actual.codigo)} en ${tiempoPorDefecto.ciudad.nombre}`}
              aria-label={`Tiempo en ${tiempoPorDefecto.ciudad.nombre}: ${condicion(
                tiempoPorDefecto.datos.actual.codigo,
              )}, ${Math.round(tiempoPorDefecto.datos.actual.temperatura)} grados. Abrir detalle`}
              className={`flex min-h-[44px] items-center gap-1 rounded-lg px-1 transition-colors hover:bg-surface-soft min-[360px]:px-2 ${
                tiempoAbierto ? "bg-surface-soft text-brand" : "text-soft hover:text-foreground"
              }`}
            >
              <IconoTiempo
                clave={claveIcono(
                  tiempoPorDefecto.datos.actual.codigo,
                  tiempoPorDefecto.datos.actual.esDia,
                )}
                width={20}
                height={20}
              />
              <span className="text-sm tabular-nums">
                {Math.round(tiempoPorDefecto.datos.actual.temperatura)}°
              </span>
            </button>
          )}
          {cita && (
            <BotonIcono
              ref={panelCita.refBoton}
              onClick={() => {
                panelCita.setAbierto((v) => !v);
                panelTiempo.cerrar(false);
              }}
              aria-expanded={citaAbierta}
              aria-controls="panel-cita"
              aria-haspopup="dialog"
              title="Cita del día"
              aria-label={`Cita del día de ${cita.autor}. Abrir detalle`}
              tono={citaAbierta ? "marca" : "suave"}
              className={citaAbierta ? "bg-surface-soft" : ""}
            >
              <IconoCita width={22} height={22} />
            </BotonIcono>
          )}
          {autenticada && (
            <NavLink
              to="/feeds"
              title="Feeds"
              aria-label="Feeds"
              className={({ isActive }) => claseIcono(isActive, "suave")}
            >
              <IconoFeeds />
            </NavLink>
          )}
          <span className="flex-1" />
          {/* Marca: en el flujo, centrada entre los iconos, mientras no quepa centrada
              en la barra sin pisarlos; a partir de `md` va centrada en la barra. */}
          <Link
            to="/"
            title="TolochaHome"
            aria-label="TolochaHome (inicio)"
            className="flex items-center gap-2 rounded-lg md:absolute md:left-1/2 md:-translate-x-1/2"
          >
            <img src="/logo.svg" alt="" width={28} height={28} className="rounded" />
            <span className="hidden text-lg font-semibold tracking-tight min-[480px]:inline">
              Tolocha<span className="text-brand">Home</span>
            </span>
          </Link>
          <span className="flex-1" />
          {autenticada && (
            <span className="hidden sm:flex">
              <NavLink
                to="/gestion"
                title="Gestionar"
                aria-label="Gestionar grupos y favoritos"
                className={({ isActive }) => claseIcono(isActive)}
              >
                <IconoGestion />
              </NavLink>
            </span>
          )}
          <BotonIcono
            onClick={siguienteTema}
            title={ICONO_TEMA[tema].etiqueta}
            aria-label={`${ICONO_TEMA[tema].etiqueta} (pulsa para cambiar)`}
            tono="suave"
          >
            {ICONO_TEMA[tema].icono}
          </BotonIcono>
          <span className="hidden items-center gap-1 sm:flex">
            {autenticada && (
              <>
                <NavLink
                  to="/config"
                  title="Configuración"
                  aria-label="Configuración"
                  className={({ isActive }) => claseIcono(isActive)}
                >
                  <IconoConfig />
                </NavLink>
                <NavLink
                  to="/perfil"
                  title="Usuario"
                  aria-label="Usuario"
                  className={({ isActive }) => claseIcono(isActive)}
                >
                  <IconoUsuario />
                </NavLink>
                <BotonIcono onClick={cerrarSesion} aria-label="Cerrar sesión">
                  <IconoSalir />
                </BotonIcono>
              </>
            )}
            <NavLink
              to="/acerca-de"
              title="Acerca de"
              aria-label="Acerca de"
              className={({ isActive }) => claseIcono(isActive)}
            >
              <IconoInfo />
            </NavLink>
            {!autenticada && estado !== "cargando" && (
              <Link
                to="/login"
                className="ml-2 inline-flex min-h-[44px] items-center rounded-lg px-3 font-bold text-brand transition-colors hover:bg-surface-soft"
              >
                Entrar
              </Link>
            )}
          </span>
          <BotonIcono
            ref={menu.refBoton}
            onClick={() => (menu.abierto ? menu.cerrar(false) : menu.setAbierto(true))}
            aria-expanded={menu.abierto}
            aria-controls="menu-navegacion"
            title="Menú"
            aria-label="Menú de navegación"
            tono="suave"
            className="sm:hidden"
          >
            <IconoMenu />
          </BotonIcono>
          {menu.abierto && (
            <div
              ref={menu.refPanel}
              id="menu-navegacion"
              className="aparecer absolute inset-x-4 top-full z-20 mt-1 space-y-1 rounded-xl border border-line bg-surface-raised p-2 shadow-md sm:hidden"
            >
              {autenticada && (
                <>
                  <NavLink
                    to="/gestion"
                    onClick={() => menu.cerrar(false)}
                    className={({ isActive }) => claseFila(isActive)}
                  >
                    <IconoGestion /> Gestionar
                  </NavLink>
                  <NavLink
                    to="/config"
                    onClick={() => menu.cerrar(false)}
                    className={({ isActive }) => claseFila(isActive)}
                  >
                    <IconoConfig /> Configuración
                  </NavLink>
                  <NavLink
                    to="/perfil"
                    onClick={() => menu.cerrar(false)}
                    className={({ isActive }) => claseFila(isActive)}
                  >
                    <IconoUsuario /> Usuario
                  </NavLink>
                  <button type="button" onClick={cerrarSesion} className={claseFila(false)}>
                    <IconoSalir /> Cerrar sesión
                  </button>
                </>
              )}
              <NavLink
                to="/acerca-de"
                onClick={() => menu.cerrar(false)}
                className={({ isActive }) => claseFila(isActive)}
              >
                <IconoInfo /> Acerca de
              </NavLink>
              {!autenticada && estado !== "cargando" && (
                <NavLink
                  to="/login"
                  onClick={() => menu.cerrar(false)}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left font-bold text-brand transition-colors hover:bg-surface-soft"
                >
                  Entrar
                </NavLink>
              )}
            </div>
          )}
          {citaAbierta && cita && (
            <div
              ref={panelCita.refPanel}
              id="panel-cita"
              role="dialog"
              aria-label="Cita del día"
              className={`${CLASE_PANEL} left-4 w-80`}
            >
              <PanelCita cita={cita} />
            </div>
          )}
          {tiempoAbierto && tiempoPorDefecto && (
            <div
              ref={panelTiempo.refPanel}
              id="panel-tiempo"
              role="dialog"
              aria-label="Detalle del tiempo"
              className={`${CLASE_PANEL} left-4 w-72`}
            >
              <PanelTiempo
                tiempo={listaTiempo}
                porDefectoId={tiempoPorDefecto.ciudad.id}
                onCambiarCiudad={(id) => editarCiudad.mutate({ id, porDefecto: true })}
                cambiando={editarCiudad.isPending}
              />
            </div>
          )}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <AvisoGlobal />
    </div>
  );
}
