type IconProps = {
  className?: string;
};

/** Pin de ubicación rojo con el punto blanco, como el de la historia "¿Dónde encontrarnos?". */
export function PinIcon({ className = "" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 28" className={className}>
      <path
        fill="currentColor"
        stroke="var(--color-ink)"
        strokeWidth={1.2}
        strokeLinejoin="round"
        d="M12 .8C6.2.8 1.6 5.4 1.6 11.1c0 7.6 8.6 14.6 9.5 15.3a1.5 1.5 0 0 0 1.8 0c.9-.7 9.5-7.7 9.5-15.3C22.4 5.4 17.8.8 12 .8Z"
      />
      <circle cx={12} cy={11} r={4.2} fill="#fff" />
    </svg>
  );
}

/** Eslabón de cadena: el ícono de los botones tipo "reserva ahora". */
export function LinkIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

/** Tenedor y cuchillo: ícono de los botones sticker del header. */
export function CutleryIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 3v5a3 3 0 0 0 6 0V3" />
      <path d="M9 3v5" />
      <path d="M9 11v10" />
      <path d="M17 21V3c2.5 2.2 3 5 3 8.5V12h-3" />
    </svg>
  );
}

/** Calendario: ícono del botón Reservar del sushi libre. */
export function CalendarIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x={3} y={5} width={18} height={16} rx={3} />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

/** Bolsa de delivery de la casa: papel con solapa, manijas y un maki de sello. */
export function TakeawayBagIcon({ className = "" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <path d="M11 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="var(--color-ink)" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M6 10h20l2 18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill="var(--color-sol)" stroke="var(--color-ink)" strokeWidth={2} strokeLinejoin="round" />
      <path d="M6 10h20l.4 4H5.6Z" fill="var(--color-bordo)" />
      <circle cx={16} cy={22} r={5.4} fill="var(--color-ink)" />
      <circle cx={16} cy={22} r={3.6} fill="#fff" />
      <circle cx={16} cy={22} r={1.7} fill="var(--color-sol)" />
    </svg>
  );
}

/** Tabla de sushi con tres piezas: para el botón de armar tabla. */
export function PlateIcon({ className = "" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className={className}>
      <rect x={2} y={6} width={20} height={12} rx={3} />
      <circle cx={7} cy={12} r={1.8} />
      <circle cx={12} cy={12} r={1.8} />
      <circle cx={17} cy={12} r={1.8} />
    </svg>
  );
}

export function ChevronDownIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Tacho de basura: borra un producto cuando queda una sola unidad en el carrito. */
export function TrashIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="m6 7 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}
