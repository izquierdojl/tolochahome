import { useState } from "react";
import type { Grupo } from "../hooks/useGroups.js";
import type { Favorito } from "../hooks/useBookmarks.js";
import {
  useBookmarks,
  useBorrarFavorito,
  useFrecuentes,
  useReordenarFavorito,
} from "../hooks/useBookmarks.js";
import { useGestosEnlace, type AnclaMenu } from "../hooks/useGestosEnlace.js";
import { esApiError } from "../lib/api.js";
import { DialogoFavorito, type CampoEditable } from "./DialogoFavorito.js";
import { EnlaceArrastrable, ListaArrastrable } from "./ListaArrastrable.js";
import { MenuFavorito, type OpcionMenu } from "./MenuFavorito.js";
import { Alerta } from "./ui/Alerta.js";
import {
  CLASE_REJILLA,
  MosaicoFavorito,
  estiloRejilla,
  leerApertura,
  leerTamano,
  type ModoEnlace,
  type Apertura,
} from "../components/MosaicoFavorito.js";
import { ImagenFavorito, dominioDe } from "../components/ImagenFavorito.js";
import { useAbrirFavorito } from "../lib/enlaces.js";
import { IconoAbrirTodos, IconoChevron } from "./Iconos.js";
import { BotonIcono } from "./ui/BotonIcono.js";
import { Tarjeta } from "./ui/Tarjeta.js";

/** Máximo de marcadores fantasma por sección mientras carga. */
const MAX_FANTASMAS = 8;

/** Sin selección ni menú de enlace de iOS: la pulsación larga es de la portada. */
const CLASE_SIN_NATIVO = "select-none [-webkit-touch-callout:none]";

function FilaFavorito({
  favorito,
  apertura,
  propsEnlace,
}: {
  favorito: Favorito;
  apertura: Apertura;
  propsEnlace?: React.AnchorHTMLAttributes<HTMLAnchorElement>;
}) {
  const abrirFavorito = useAbrirFavorito();
  const dominio = dominioDe(favorito.url);

  function abrir(e: React.MouseEvent) {
    e.preventDefault();
    abrirFavorito(favorito, apertura);
  }

  return (
    <a
      {...propsEnlace}
      href={favorito.url}
      onClick={abrir}
      title={`${favorito.titulo} — ${dominio}`}
      className={`flex min-h-[44px] items-center gap-3 rounded-lg px-2 text-soft transition-colors hover:bg-surface-soft hover:text-foreground ${propsEnlace?.className ?? ""}`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-soft">
        <ImagenFavorito favorito={favorito} variante="fila" />
      </span>
      <span className="min-w-0 flex-1 truncate font-medium">{favorito.titulo}</span>
      <span className="truncate text-sm text-muted">{dominio}</span>
    </a>
  );
}

/** Marcadores de posición con la forma del contenido mientras carga (ocultos a lectores). */
function Fantasmas({ cantidad, listas }: { cantidad: number; listas: boolean }) {
  const unidades = Array.from({ length: cantidad }, (_, i) => i);
  if (listas) {
    return (
      <>
        {unidades.map((i) => (
          <div key={i} aria-hidden className="flex min-h-[44px] items-center gap-3 px-2">
            <span className="h-7 w-7 shrink-0 rounded-md bg-surface-soft motion-safe:animate-pulse" />
            <span className="h-3 flex-1 rounded bg-surface-soft motion-safe:animate-pulse" />
          </div>
        ))}
      </>
    );
  }
  return (
    <>
      {unidades.map((i) => (
        <div key={i} aria-hidden className="min-w-0 overflow-hidden rounded-xl border border-line">
          <div className="aspect-[4/3] bg-surface-soft motion-safe:animate-pulse" />
          <div className="space-y-1.5 px-2 py-2">
            <div className="mx-auto h-2 w-3/4 rounded bg-surface-soft motion-safe:animate-pulse" />
            <div className="mx-auto h-2 w-1/2 rounded bg-surface-soft motion-safe:animate-pulse" />
          </div>
        </div>
      ))}
    </>
  );
}

/** Punto con el color propio del grupo (si lo tiene). */
export function PuntoColor({ color }: { color: string | null | undefined }) {
  if (!color) return null;
  return (
    <span
      aria-hidden
      className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10"
      style={{ backgroundColor: color }}
    />
  );
}

/** Contador discreto en pastilla. */
function Contador({ total }: { total: number }) {
  return (
    <span className="rounded-full bg-surface-soft px-2 py-0.5 text-xs tabular-nums text-muted">
      {total}
    </span>
  );
}

function BotonAbrirTodos({
  grupo,
  favoritos,
  pendiente,
  onAbrir,
}: {
  grupo: Grupo;
  favoritos: Favorito[] | undefined;
  pendiente: boolean;
  onAbrir: () => void;
}) {
  const listo = !pendiente && (favoritos?.length ?? 0) > 0;
  const texto = `Abrir los ${grupo.favoritos} enlaces de ${grupo.nombre} en pestañas nuevas`;

  return (
    <BotonIcono
      onClick={onAbrir}
      disabled={!listo}
      title={texto}
      aria-label={texto}
      className="gap-2 px-2"
    >
      <Contador total={grupo.favoritos} />
      <IconoAbrirTodos width={16} height={16} />
    </BotonIcono>
  );
}

/**
 * Cuerpo de una sección: mosaicos o filas, con su carga, su estado vacío y las
 * acciones bajo demanda. Con `groupId` se reordenan y el menú permite editarlos.
 */
function ListaFavoritos({
  favoritos,
  pendiente,
  fantasmas,
  listas,
  apertura,
  vacio,
  groupId,
  onLevantar,
}: {
  favoritos: Favorito[] | undefined;
  pendiente: boolean;
  fantasmas: number;
  listas: boolean;
  apertura: Apertura;
  vacio: string;
  groupId?: string;
  onLevantar?: () => void;
}) {
  const [tamano] = useState(() => leerTamano());
  const cargando = pendiente && !favoritos;
  const editable = groupId !== undefined;
  const abrirFavorito = useAbrirFavorito();
  const reordenar = useReordenarFavorito(groupId ?? "");
  const borrar = useBorrarFavorito();
  const [menu, setMenu] = useState<AnclaMenu | null>(null);
  const [dialogo, setDialogo] = useState<{ favorito: Favorito; campo: CampoEditable } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { propsEnlace, levantado } = useGestosEnlace({
    pulsacionLarga: !editable,
    onMenu: setMenu,
    onLevantar,
  });

  function cerrarMenu() {
    menu?.enlace.focus({ preventScroll: true });
    setMenu(null);
  }

  async function eliminar(favorito: Favorito) {
    if (!window.confirm(`¿Eliminar «${favorito.titulo}»?`)) return;
    setError(null);
    try {
      await borrar.mutateAsync(favorito.id);
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo eliminar el enlace.");
    }
  }

  function opcionesMenu(favorito: Favorito): OpcionMenu[] {
    const elegir = (accion: () => void) => () => {
      cerrarMenu();
      accion();
    };
    const abrir: OpcionMenu[] = [
      { etiqueta: "Abrir en esta pestaña", onElegir: elegir(() => abrirFavorito(favorito, "misma")) },
      { etiqueta: "Abrir en otra pestaña", onElegir: elegir(() => abrirFavorito(favorito, "nueva")) },
    ];
    if (!editable) return abrir;
    return [
      ...abrir,
      { etiqueta: "Cambiar nombre", onElegir: elegir(() => setDialogo({ favorito, campo: "titulo" })) },
      { etiqueta: "Cambiar enlace", onElegir: elegir(() => setDialogo({ favorito, campo: "url" })) },
      { etiqueta: "Eliminar", peligro: true, onElegir: elegir(() => void eliminar(favorito)) },
    ];
  }

  function enlace(f: Favorito, props?: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return listas ? (
      <FilaFavorito favorito={f} apertura={apertura} propsEnlace={props} />
    ) : (
      <MosaicoFavorito
        favorito={f}
        apertura={apertura}
        onEditar={() => undefined}
        onBorrar={() => undefined}
        soloLectura
        propsEnlace={props}
      />
    );
  }

  const elementos = favoritos?.map((f) => {
    const contenido = enlace(f, { ...propsEnlace(f), className: CLASE_SIN_NATIVO });
    return editable ? (
      <EnlaceArrastrable key={f.id} id={f.id}>
        {contenido}
      </EnlaceArrastrable>
    ) : (
      <div
        key={f.id}
        className={`min-w-0 rounded-xl transition-transform ${levantado === f.id ? "scale-105 ring-2 ring-brand" : ""}`}
      >
        {contenido}
      </div>
    );
  });

  const rejilla = (
    <div
      className={listas ? "mt-2 space-y-0.5" : `mt-3 ${CLASE_REJILLA}`}
      style={listas ? undefined : estiloRejilla(tamano)}
    >
      {cargando && <Fantasmas cantidad={fantasmas} listas={listas} />}
      {elementos}
    </div>
  );

  return (
    <div className="pb-2">
      {cargando && (
        <p role="status" className="sr-only">
          Cargando…
        </p>
      )}
      {error && <Alerta className="mt-2">{error}</Alerta>}
      {editable ? (
        <ListaArrastrable
          favoritos={favoritos ?? []}
          listas={listas}
          copia={(f) => enlace(f)}
          onReordenar={(id, orden) => {
            setError(null);
            // `mutateAsync` y no los callbacks de `mutate`, que solo avisan del último.
            reordenar
              .mutateAsync({ id, orden })
              .catch(() => setError("No se pudo guardar el nuevo orden."));
          }}
          onMenu={setMenu}
          onLevantar={onLevantar}
        >
          {rejilla}
        </ListaArrastrable>
      ) : (
        rejilla
      )}
      {favoritos?.length === 0 && <p className="text-sm text-muted">{vacio}</p>}
      {menu && (
        <MenuFavorito
          titulo={menu.favorito.titulo}
          x={menu.x}
          y={menu.y}
          opciones={opcionesMenu(menu.favorito)}
          onCerrar={cerrarMenu}
        />
      )}
      {dialogo && (
        <DialogoFavorito
          favorito={dialogo.favorito}
          campo={dialogo.campo}
          onCerrar={() => setDialogo(null)}
        />
      )}
    </div>
  );
}

/** Persiana del cuerpo: el margen lateral negativo deja ver sombra y elevación de los mosaicos. */
function Persiana({
  barra,
  plegado,
  children,
}: {
  barra: boolean;
  plegado: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        barra
          ? "grid grid-rows-[1fr]"
          : `grid transition-[grid-template-rows] duration-300 ${plegado ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`
      }
    >
      <div className="-mx-2 overflow-hidden px-2">{children}</div>
    </div>
  );
}

/** Sección de grupo solo presentación: cabecera, persiana y mosaicos de apertura. */
export function SeccionGrupo({
  grupo,
  modo,
  plegado = false,
  alternarPlegado,
  variante = "seccion",
  onLevantar,
}: {
  grupo: Grupo;
  modo: ModoEnlace;
  plegado?: boolean;
  alternarPlegado?: () => void;
  variante?: "seccion" | "barra";
  onLevantar?: () => void;
}) {
  const favoritos = useBookmarks(grupo.id);
  const apertura = leerApertura();
  const listas = modo === "listas";
  const barra = variante === "barra";
  const [aviso, setAviso] = useState<string | null>(null);

  function abrirTodos() {
    const lista = favoritos.data ?? [];
    let bloqueadas = 0;
    for (const favorito of lista) {
      const ventana = window.open(favorito.url, "_blank");
      if (ventana) {
        ventana.opener = null;
      } else {
        bloqueadas += 1;
      }
    }
    setAviso(
      bloqueadas > 0
        ? `El navegador bloqueó ${bloqueadas} de ${lista.length} pestañas. Permite las ventanas emergentes para este sitio y vuelve a intentarlo.`
        : null,
    );
  }

  return (
    <Tarjeta
      aria-label={grupo.nombre}
      id={barra ? "panel-grupo-activo" : undefined}
      role={barra ? "tabpanel" : undefined}
    >
      <div className="flex min-h-[44px] w-full items-center gap-1">
        {barra ? (
          <span className="flex min-h-[44px] flex-1 items-center gap-2">
            <PuntoColor color={grupo.color} />
            <span className="flex-1 text-base font-semibold">{grupo.nombre}</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={alternarPlegado}
            aria-expanded={!plegado}
            className="-ml-1 flex min-h-[44px] flex-1 items-center gap-2 rounded-lg pl-1 text-left"
          >
            <IconoChevron
              className={`shrink-0 text-muted transition-transform ${plegado ? "-rotate-90" : ""}`}
            />
            <PuntoColor color={grupo.color} />
            <span className="flex-1 text-base font-semibold">{grupo.nombre}</span>
          </button>
        )}
        <BotonAbrirTodos grupo={grupo} favoritos={favoritos.data} pendiente={favoritos.isPending} onAbrir={abrirTodos} />
      </div>
      {aviso && (
        <p role="alert" className="mt-2 text-sm text-brand">
          {aviso}
        </p>
      )}
      <Persiana barra={barra} plegado={plegado}>
        <ListaFavoritos
          favoritos={favoritos.data}
          pendiente={favoritos.isPending}
          fantasmas={Math.min(grupo.favoritos, MAX_FANTASMAS)}
          listas={listas}
          apertura={apertura}
          vacio="Sin favoritos todavía."
          groupId={grupo.id}
          onLevantar={onLevantar}
        />
      </Persiana>
    </Tarjeta>
  );
}

/** Sección «Frecuentes»: vista derivada por visitas; ni se edita, ni se reordena, ni tiene «Abrir todos». */
export function SeccionFrecuentes({
  modo,
  plegado = false,
  alternarPlegado,
  variante = "seccion",
  onLevantar,
}: {
  modo: ModoEnlace;
  plegado?: boolean;
  alternarPlegado?: () => void;
  variante?: "seccion" | "barra";
  onLevantar?: () => void;
}) {
  const frecuentes = useFrecuentes();
  const apertura = leerApertura();
  const listas = modo === "listas";
  const barra = variante === "barra";
  const total = frecuentes.data?.length ?? 0;

  return (
    <Tarjeta
      aria-label="Frecuentes"
      id={barra ? "panel-grupo-activo" : undefined}
      role={barra ? "tabpanel" : undefined}
    >
      <div className="flex min-h-[44px] w-full items-center gap-1">
        {barra ? (
          <span className="flex min-h-[44px] flex-1 items-center gap-2">
            <span className="flex-1 text-base font-semibold">Frecuentes</span>
            <Contador total={total} />
          </span>
        ) : (
          <button
            type="button"
            onClick={alternarPlegado}
            aria-expanded={!plegado}
            className="-ml-1 flex min-h-[44px] flex-1 items-center gap-2 rounded-lg pl-1 text-left"
          >
            <IconoChevron
              className={`shrink-0 text-muted transition-transform ${plegado ? "-rotate-90" : ""}`}
            />
            <span className="flex-1 text-base font-semibold">Frecuentes</span>
            <Contador total={total} />
          </button>
        )}
      </div>
      <Persiana barra={barra} plegado={plegado}>
        <ListaFavoritos
          favoritos={frecuentes.data}
          pendiente={frecuentes.isPending}
          fantasmas={4}
          listas={listas}
          apertura={apertura}
          vacio="Aún no hay enlaces frecuentes."
          onLevantar={onLevantar}
        />
      </Persiana>
    </Tarjeta>
  );
}

/** Sección fantasma mientras se cargan los grupos de la portada. */
export function SeccionesFantasma({ modo }: { modo: ModoEnlace }) {
  const [tamano] = useState(() => leerTamano());
  const listas = modo === "listas";
  return (
    <>
      <p role="status" className="sr-only">
        Cargando grupos…
      </p>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden className="rounded-xl border border-line bg-surface-raised/60 p-4 shadow-sm">
          <div className="flex min-h-[44px] items-center">
            <div className="h-3.5 w-32 rounded bg-surface-soft motion-safe:animate-pulse" />
          </div>
          <div
            className={listas ? "mt-2 space-y-0.5" : `mt-3 ${CLASE_REJILLA}`}
            style={listas ? undefined : estiloRejilla(tamano)}
          >
            <Fantasmas cantidad={listas ? 3 : 6} listas={listas} />
          </div>
        </div>
      ))}
    </>
  );
}
