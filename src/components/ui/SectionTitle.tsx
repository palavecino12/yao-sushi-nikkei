type SectionTitleProps = {
  children: React.ReactNode;
  className?: string;
};

/** Título con el borde grueso bordó del menú impreso (ver `.title-sticker`). */
export function SectionTitle({ children, className = "" }: SectionTitleProps) {
  return (
    <h2 className={`title-sticker text-4xl sm:text-5xl lg:text-6xl ${className}`}>
      {children}
    </h2>
  );
}
