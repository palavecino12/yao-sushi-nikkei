type SectionTitleProps = {
  children: React.ReactNode;
  className?: string;
};

/** Título con el borde grueso bordó del menú impreso (ver `.title-sticker`). */
export function SectionTitle({ children, className = "" }: SectionTitleProps) {
  return (
    <h2 className={`title-sticker text-6xl sm:text-7xl lg:text-8xl ${className}`}>
      {children}
    </h2>
  );
}
