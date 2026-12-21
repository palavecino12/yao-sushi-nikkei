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

/** Bolsa de compra para el acceso flotante al pedido. */
export function ShoppingBagIcon({ className = "" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 8.5h14l-1 12H6l-1-12Z" />
      <path d="M9 8.5V6a3 3 0 0 1 6 0v2.5" />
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
