/**
 * Escucha el scroll vertical de la página, venga del documento (escritorio) o de
 * `.page-scroll` (táctil). Ignora los carruseles. Devuelve la función para dejar de escuchar.
 */
export function onPageScroll(listener: () => void) {
  function handle(event: Event) {
    const target = event.target;
    if (target === document || (target instanceof Element && target.classList.contains("page-scroll"))) {
      listener();
    }
  }

  // El evento `scroll` de un elemento no burbujea: hay que escucharlo en captura.
  document.addEventListener("scroll", handle, { capture: true, passive: true });
  return () => document.removeEventListener("scroll", handle, { capture: true });
}
