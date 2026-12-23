type SectionLabelProps = {
  children: React.ReactNode;
  /** `dark`: la pantalla es bordó, así que la etiqueta va en papel. */
  on?: "light" | "dark";
  className?: string;
  id?: string;
};

/**
 * Etiqueta de categoría (Entradas, Rolls, Tablas…): un sello con texto liso sobre
 * fondo sólido. Se diferencia del nombre del producto, que va grande y sin caja.
 */
export function SectionLabel({ children, on = "light", className = "", id }: SectionLabelProps) {
  return (
    <h2 id={id} className={`section-label ${on === "dark" ? "section-label-dark" : ""} ${className}`}>
      {children}
    </h2>
  );
}
