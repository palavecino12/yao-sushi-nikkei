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
 * Anima el scroll cuando se toca un apartado del índice (`<a href="#id">` de la misma
 * página). Usa el scroll suave nativo (`scrollIntoView`), que corre en el compositor y
 * no gasta JavaScript por frame.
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

    const onClick = (event: MouseEvent) => {
      // Solo el click principal, sin teclas modificadoras (abrir en otra pestaña, etc.).
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      const link =
        target instanceof Element
          ? target.closest<HTMLAnchorElement>('a[href^="#"]')
          : null;
      if (!link) return;

      const id = decodeURIComponent(link.hash.slice(1));
      if (!id) return;

      const section = document.getElementById(id);
      if (!section) return;

      event.preventDefault();
      // El apartado queda en la URL sin sumar una entrada al historial.
      history.replaceState(null, "", link.hash);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        section.scrollIntoView();
        return;
      }

      restoreSnap();
      animating = true;
      root.classList.add(SNAP_OFF);
      stopListening = onPageScroll(onScroll);
      // `block: "start"` respeta el `scroll-padding-top` del header (4rem).
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      safetyTimer = window.setTimeout(restoreSnap, SAFETY_MS);
    };

    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      restoreSnap();
    };
  }, []);

  return null;
}
