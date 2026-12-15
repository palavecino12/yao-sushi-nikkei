type ScreenProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Un "apartado": ocupa al menos el alto visible y el scroll se ajusta a su inicio
 * (ver `.screen` en globals.css). Si el contenido es más alto, crece.
 */
export function Screen({ children, className = "" }: ScreenProps) {
  return <div className={`screen ${className}`}>{children}</div>;
}
