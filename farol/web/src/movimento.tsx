import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Entrada discreta ao rolar a página. Com "reduzir movimento" ligado, só a opacidade muda. */
export function Surge({
  children,
  atraso = 0,
  className,
}: {
  children: ReactNode;
  atraso?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, delay: atraso, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}
