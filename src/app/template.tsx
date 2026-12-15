import * as motion from "motion/react-client";

/**
 * A diferencia de layout.tsx, un template se vuelve a montar en cada
 * navegación. Por eso sirve para animar la entrada de cada página.
 * Solo animamos opacidad: no interfiere con el scroll ni con los anclajes (#rolls).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
