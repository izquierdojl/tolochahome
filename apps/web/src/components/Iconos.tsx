/** Iconos SVG inline propios (sin dependencias): trazo actual, 24px. */

import type { ClaveIcono } from "../lib/tiempo.js";

function base(props: React.SVGProps<SVGSVGElement>, camino: React.ReactNode) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {camino}
    </svg>
  );
}

export function IconoInicio() {
  return base(
    {},
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10.5V20h13v-9.5" />
    </>,
  );
}

export function IconoGestion() {
  return base(
    {},
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2.2" />
      <circle cx="10" cy="17" r="2.2" />
    </>,
  );
}

export function IconoUsuario() {
  return base(
    {},
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5" />
    </>,
  );
}

export function IconoSol() {
  return base(
    {},
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19" />
    </>,
  );
}

export function IconoLuna() {
  return base({}, <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />);
}

export function IconoAuto() {
  return base(
    {},
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5" />
      <path d="M4 20h16" strokeDasharray="2 2" />
    </>,
  );
}

export function IconoConfig() {
  return base(
    {},
    <>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </>,
  );
}

export function IconoFeeds(props: React.SVGProps<SVGSVGElement>) {
  return base(
    props,
    <>
      <path d="M5 11a8 8 0 0 1 8 8" />
      <path d="M5 5a14 14 0 0 1 14 14" />
      <circle cx="6" cy="18" r="1.4" fill="currentColor" stroke="none" />
    </>,
  );
}

export function IconoCita(props: React.SVGProps<SVGSVGElement>) {
  return base(
    props,
    <>
      <circle cx="7.5" cy="15.5" r="2.3" fill="currentColor" />
      <circle cx="16.5" cy="15.5" r="2.3" fill="currentColor" />
      <path d="M5.2 15.5c0-3.8 1.4-6 4.6-7.5" />
      <path d="M14.2 15.5c0-3.8 1.4-6 4.6-7.5" />
    </>,
  );
}

export function IconoInfo() {
  return base(
    {},
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="7.8" r="0.4" fill="currentColor" />
    </>,
  );
}

export function IconoSalir() {
  return base(
    {},
    <>
      <path d="M14 4H6v16h8" />
      <path d="M10 12h11M18 8.5 21.5 12 18 15.5" />
    </>,
  );
}

export function IconoLapiz() {
  return base(
    {},
    <>
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" />
    </>,
  );
}

export function IconoPapelera() {
  return base(
    {},
    <>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>,
  );
}

export function IconoMas() {
  return base({}, <path d="M12 5v14M5 12h14" />);
}

export function IconoX() {
  return base({}, <path d="M6 6l12 12M18 6 6 18" />);
}

export function IconoSubir() {
  return base({}, <path d="M6 15l6-6 6 6" />);
}

export function IconoBajar() {
  return base({}, <path d="M6 9l6 6 6-6" />);
}

export function IconoGuardar() {
  return base(
    {},
    <>
      <path d="M4 12.5 9.5 18 20 6.5" />
    </>,
  );
}

export function IconoMenu() {
  return base({}, <path d="M4 7h16M4 12h16M4 17h16" />);
}

export function IconoPlegar() {
  return base({}, <path d="M6 6l6 6 6-6M6 13l6 6 6-6" />);
}

export function IconoDesplegar() {
  return base({}, <path d="M6 18l6-6 6 6M6 11l6-6 6 6" />);
}

export function IconoOjo() {
  return base(
    {},
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>,
  );
}

export function IconoOjoTachado() {
  return base(
    {},
    <>
      <path d="M4 4l16 16" />
      <path d="M10.6 6a15.6 15.6 0 0 1 1.4-.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-2.7 3.4M6.6 7.9A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9.4 9.4 0 0 0 4.2-1" />
      <path d="M9.9 10.2a3 3 0 0 0 4 4" />
    </>,
  );
}

export function IconoAbrirTodos(props: React.SVGProps<SVGSVGElement>) {
  return base(
    props,
    <>
      <path d="M13 5h6v6" />
      <path d="M19 5l-8 8" />
      <path d="M11 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
    </>,
  );
}

/** Chevron hacia abajo (plegado/desplegado de secciones). */
export function IconoChevron(props: React.SVGProps<SVGSVGElement>) {
  return base({ width: 18, height: 18, ...props }, <path d="M6 9l6 6 6-6" />);
}

/** Asa de arrastre (seis puntos). */
export function IconoArrastrar() {
  return base(
    { fill: "currentColor", stroke: "none" },
    <>
      <circle cx="9" cy="6" r="1.5" />
      <circle cx="15" cy="6" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="18" r="1.5" />
      <circle cx="15" cy="18" r="1.5" />
    </>,
  );
}

/** Recargar (obtener vista previa de nuevo). */
export function IconoRecargar() {
  return base(
    {},
    <>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 5v6h-6" />
    </>,
  );
}

/** Marca de confirmación pequeña. */
export function IconoCheck(props: React.SVGProps<SVGSVGElement>) {
  return base({ width: 16, height: 16, ...props }, <path d="M4 12.5 9.5 18 20 6.5" />);
}

/** Estrella (marcar por defecto). */
export function IconoEstrella() {
  return base(
    {},
    <path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8Z" />,
  );
}

/** Icono meteorológico según la clave del código WMO. */
export function IconoTiempo({
  clave,
  ...props
}: { clave: ClaveIcono } & React.SVGProps<SVGSVGElement>) {
  const nube = <path d="M6.5 17h10a3.3 3.3 0 0 0 .3-6.6A4.4 4.4 0 0 0 8.4 9.2 3.3 3.3 0 0 0 6.5 17Z" />;
  switch (clave) {
    case "despejado-dia":
      return base(
        props,
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" />
        </>,
      );
    case "despejado-noche":
      return base(props, <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />);
    case "parcial-dia":
      return base(
        props,
        <>
          <circle cx="8.5" cy="7.5" r="2.4" />
          <path d="M8.5 3.2v1.3M8.5 10.5v1.3M4.2 7.5h1.3M11.5 7.5h1.3M5.4 4.4 6.3 5.3M10.7 9.7l.9.9M11.6 4.4l-.9.9" />
          {nube}
        </>,
      );
    case "parcial-noche":
      return base(
        props,
        <>
          <path d="M12 3.5A4.5 4.5 0 0 1 6.8 9 4.5 4.5 0 1 0 12 3.5Z" />
          {nube}
        </>,
      );
    case "nublado":
      return base(props, nube);
    case "niebla":
      return base(
        props,
        <>
          {nube}
          <path d="M6.5 20h11M8.5 22.4h7" />
        </>,
      );
    case "llovizna":
      return base(
        props,
        <>
          {nube}
          <path d="M9 19.6v1.1M13 19.6v1.1M17 19.6v1.1" />
        </>,
      );
    case "lluvia":
      return base(
        props,
        <>
          {nube}
          <path d="M9.4 19l-1.2 2.6M13.4 19l-1.2 2.6M17.4 19l-1.2 2.6" />
        </>,
      );
    case "nieve":
      return base(
        props,
        <>
          {nube}
          <path d="M9.5 19.6v2.2M8.4 20.7h2.2M15.5 19.6v2.2M14.4 20.7h2.2" />
        </>,
      );
    case "tormenta":
      return base(
        props,
        <>
          {nube}
          <path d="M12.6 17.6 10.4 21h2l-1 2.2" />
        </>,
      );
  }
}
