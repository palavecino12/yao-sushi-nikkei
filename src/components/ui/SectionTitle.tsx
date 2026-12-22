type SectionTitleProps = {
  children: React.ReactNode;
  className?: string;
  /** `h1` para el título principal de una página. */
  as?: "h1" | "h2";
  id?: string;
};

/**
 * Título de pantalla: mismo tamaño y borde en toda la web (ver `.section-title`).
 * Sobre fondos oscuros sumar `title-sticker-light`.
 */
export function SectionTitle({
  children,
  className = "",
  as: Tag = "h2",
  id,
}: SectionTitleProps) {
  return (
    <Tag id={id} className={`title-sticker section-title ${className}`}>
      {children}
    </Tag>
  );
}
