import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import type { Medida } from "./conteudo/autor";

const SUAVE = [0.23, 1, 0.32, 1] as const;

function Barra({ pct, rotulo, forte }: { pct: number; rotulo: string; forte?: boolean }) {
  return (
    <div>
      <p className="mb-2 text-base">{rotulo}</p>
      <div className="h-12 md:h-14">
        <motion.div
          className={cn("h-full origin-left rounded-sm", forte ? "bg-luz" : "bg-primary/45")}
          style={{ width: `${pct}%`, minWidth: 3 }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: SUAVE }}
        />
      </div>
    </div>
  );
}

/** Desenho do número de um destaque. As barras estão em escala: a pequena é pequena mesmo. */
export function DesenhoDaMedida({ medida }: { medida: Medida }) {
  if (medida.tipo === "barras") {
    return (
      <div className="flex flex-col gap-6">
        <Barra pct={100} rotulo={medida.rotuloDe} />
        <Barra pct={(medida.para / medida.de) * 100} rotulo={medida.rotuloPara} forte />
      </div>
    );
  }
  if (medida.tipo === "acertos") {
    return (
      <figure>
        <div
          role="img"
          aria-label={`${medida.certos} de ${medida.total}`}
          className="grid max-w-[520px] grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5"
        >
          {Array.from({ length: medida.total }, (_, i) => (
            <motion.span
              key={i}
              className={cn(
                "aspect-square rounded-[3px]",
                i < medida.certos ? "bg-luz" : "border-2 border-foreground/50",
              )}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.008, ease: SUAVE }}
            />
          ))}
        </div>
        <figcaption className="mt-4 text-base">{medida.legenda}</figcaption>
      </figure>
    );
  }
  return (
    <figure>
      <ol className="flex flex-col gap-2">
        {medida.etapas.map((e, i) => (
          <motion.li
            key={e}
            className={cn(
              "w-fit rounded-md px-4 py-2.5 text-lg font-medium",
              i === medida.etapas.length - 1 ? "bg-luz text-noite" : "bg-foreground/10",
            )}
            style={{ marginLeft: `${i * 9}%` }}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.12, ease: SUAVE }}
          >
            {e}
          </motion.li>
        ))}
      </ol>
      <figcaption className="mt-4 text-base">{medida.legenda}</figcaption>
    </figure>
  );
}
