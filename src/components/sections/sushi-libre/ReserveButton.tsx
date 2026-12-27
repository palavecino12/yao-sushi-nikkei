"use client";

import { useRouter } from "next/navigation";
import { CalendarIcon } from "@/components/ui/Icons";

/** Lleva a las sucursales para elegir dónde reservar el sushi libre. */
export function ReserveButton({ className = "" }: { className?: string }) {
  const router = useRouter();

  const goToBranches = () => {
    router.push("/sucursales?modo=reserva");
  };

  return (
    <button type="button" onClick={goToBranches} className={`add-button ${className}`}>
      <CalendarIcon className="size-5 shrink-0" />
      Reservar
    </button>
  );
}
