import { useSyncExternalStore } from "react";

/** Misma condición que la variante `desk:` de globals.css: pantalla de escritorio. */
export const DESK_QUERY = "(min-width: 64rem) and (min-height: 36rem)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DESK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useIsDesk() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESK_QUERY).matches,
    () => false,
  );
}
