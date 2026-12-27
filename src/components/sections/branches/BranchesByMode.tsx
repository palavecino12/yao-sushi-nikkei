"use client";

import { useSearchParams } from "next/navigation";
import { Branches } from "./Branches";

/** Único lugar que lee `?modo=reserva`. Necesita un `<Suspense>` por encima. */
export function BranchesByMode() {
  const isReserving = useSearchParams().get("modo") === "reserva";
  return <Branches isReserving={isReserving} />;
}
