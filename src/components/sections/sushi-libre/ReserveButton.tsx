import Link from "next/link";
import { CalendarIcon } from "@/components/ui/Icons";

/** Lleva a las sucursales para elegir dónde reservar el sushi libre. */
export function ReserveButton({ className = "" }: { className?: string }) {
  return (
    <Link href="/sucursales?modo=reserva" className={`add-button ${className}`}>
      <CalendarIcon className="size-5 shrink-0" />
      Reservar
    </Link>
  );
}
