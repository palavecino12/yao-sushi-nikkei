"use client";

import { useEffect } from "react";
import { onPageScroll } from "@/lib/onPageScroll";

/** Clase que apaga el scroll-snap mientras dura el viaje (ver `globals.css`). */
const SNAP_OFF = "snap-off";

/** Sin eventos de scroll durante este tiempo, la animación del navegador ya terminó. */
const IDLE_MS = 180;

/** Red de seguridad: si no llegan eventos de scroll, devolvemos el snap igual. */
const SAFETY_MS = 4000;

/**
 * Anima el scroll de los índices (`<a href="#id">`) y el regreso al inicio del logo
 * (`<a data-scroll-top>` estando ya en la portada). Usa el scroll suave nativo, que
 * corre en el compositor y no gasta JavaScript por frame.
 *
 * Mientras viaja apaga `scroll-snap-type` para que `scroll-snap-stop: always` no lo
 * frene en un apartado intermedio, y lo vuelve a prender al terminar. Con "reducir
 * movimiento" activado salta directo, sin desplazamiento.
 */
export function SmoothHashScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let idleTimer = 0;
    let safetyTimer = 0;
    let animating = false;
    let stopListening = () => {};

    const restoreSnap = () => {
      if (!animating) return;
      animating = false;
      window.clearTimeout(idleTimer);
      window.clearTimeout(safetyTimer);
      stopListening();
      root.classList.remove(SNAP_OFF);
    };

    // El navegador no avisa cuándo termina el scroll suave: lo damos por terminado
    // cuando pasa un rato sin eventos de scroll.
    const onScroll = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(restoreSnap, IDLE_MS);
    };

    /** Ejecuta un scroll apagando el snap solo mientras dura el viaje. */
    const travel = (run: (behavior: ScrollBehavior) => void) => {
      restoreSnap();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        run("auto");
        return;
      }
      animating = true;
      root.classList.add(SNAP_OFF);
      stopListening = onPageScroll(onScroll);
      run("smooth");
      safetyTimer = window.setTimeout(restoreSnap, SAFETY_MS);
    };

    /** En táctil el scroll vive en `.page-scroll`; en escritorio, en el documento. */
    const getPageScroller = () => {
      const page = document.querySelector<HTMLElement>(".page-scroll");
      if (!page) return null;
      const overflowY = window.getComputedStyle(page).overflowY;
      return overflowY === "auto" || overflowY === "scroll" ? page : null;
    };

    const scrollPageToTop = (behavior: ScrollBehavior) => {
      const page = getPageScroller();
      if (page) page.scrollTo({ top: 0, behavior });
      else window.scrollTo({ top: 0, behavior });
    };

    /**
     * Logo en la portada: ya estamos en `/`, así que volvemos arriba a mano. Se escucha
     * en captura para interceptar antes que el handler de `next/link` (que en fase de
     * burbujeo ya habría disparado la navegación y marcado el evento como prevenido).
     */
    const onTopClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const topLink = target.closest<HTMLAnchorElement>("a[data-scroll-top]");
      if (!topLink || window.location.pathname !== "/") return;

      event.preventDefault();
      event.stopPropagation();
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
      const page = getPageScroller();
      const atTop = page ? page.scrollTop <= 0 : window.scrollY <= 0;
      if (!atTop) travel(scrollPageToTop);
    };

    const onClick = (event: MouseEvent) => {
      // Solo el click principal, sin teclas modificadoras (abrir en otra pestaña, etc.).
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;

      const id = decodeURIComponent(link.hash.slice(1));
      if (!id) return;

      const section = document.getElementById(id);
      if (!section) return;

      event.preventDefault();
      // El apartado queda en la URL sin sumar una entrada al historial.
      history.replaceState(null, "", link.hash);
      // `block: "start"` respeta el `scroll-padding-top` del header (4rem).
      travel((behavior) =>
        section.scrollIntoView({ behavior, block: "start" }),
      );
    };

    document.addEventListener("click", onTopClick, true);
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onTopClick, true);
      document.removeEventListener("click", onClick);
      restoreSnap();
    };
  }, []);

  return null;
}
