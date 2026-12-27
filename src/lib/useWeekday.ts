import { useSyncExternalStore } from "react";
import type { Weekday } from "@/data/promos";

// El día se toma con la hora de Mendoza, sin importar cómo esté configurado el teléfono.
const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Argentina/Mendoza",
  weekday: "short",
});
const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getWeekday = () => names.indexOf(formatter.format(new Date())) as Weekday;

// Si la página queda abierta, el día se actualiza solo (cada minuto o al volver a la pestaña).
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** Día de hoy, o `null` mientras la página se genera en el servidor. */
export function useWeekday() {
  return useSyncExternalStore<Weekday | null>(subscribe, getWeekday, () => null);
}
