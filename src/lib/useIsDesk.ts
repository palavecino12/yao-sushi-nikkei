import { useSyncExternalStore } from "react";

/** Misma condición que la variante `desk:` de globals.css: pantalla de escritorio. */
export const DESK_QUERY = "(min-width: 64rem) and (min-height: 36rem)";
/** Misma condición que la variante `desklow:` de globals.css: escritorio de poca altura. */
export const DESK_LOW_QUERY =
  "(min-width: 64rem) and (min-height: 36rem) and (max-height: 46rem)";

function createSubscribe(query: string) {
  return function subscribe(onChange: () => void) {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  };
}

const subscribeDesk = createSubscribe(DESK_QUERY);
const subscribeDeskLow = createSubscribe(DESK_LOW_QUERY);

export function useIsDesk() {
  return useSyncExternalStore(
    subscribeDesk,
    () => window.matchMedia(DESK_QUERY).matches,
    () => false,
  );
}

export function useIsDeskLow() {
  return useSyncExternalStore(
    subscribeDeskLow,
    () => window.matchMedia(DESK_LOW_QUERY).matches,
    () => false,
  );
}
