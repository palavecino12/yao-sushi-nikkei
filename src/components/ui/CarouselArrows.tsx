type ArrowButtonProps = {
  direction: "prev" | "next";
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/** Flecha sticker de los carruseles. Solo existe en escritorio: en celular se desliza. */
export function ArrowButton({ direction, label, onClick, disabled = false, className = "", style }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`carousel-arrow ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" className="size-7">
        <path d={direction === "prev" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
      </svg>
    </button>
  );
}

type CarouselArrowsProps = {
  index: number;
  total: number;
  /** Cómo se llama cada elemento, para los lectores de pantalla. */
  noun: string;
  onChange: (index: number) => void;
  className?: string;
};

/** Par de flechas a los costados de un carrusel con principio y fin. */
export function CarouselArrows({ index, total, noun, onChange, className = "" }: CarouselArrowsProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 z-30 ${className}`}>
      <ArrowButton
        direction="prev"
        label={`${noun} anterior`}
        disabled={index <= 0}
        onClick={() => onChange(index - 1)}
        className="absolute left-2 top-[calc(50%-1.75rem)]"
      />
      <ArrowButton
        direction="next"
        label={`${noun} siguiente`}
        disabled={index >= total - 1}
        onClick={() => onChange(index + 1)}
        className="absolute right-2 top-[calc(50%-1.75rem)]"
      />
    </div>
  );
}
