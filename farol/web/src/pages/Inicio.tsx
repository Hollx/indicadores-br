import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { AUTOR, CHAMADA } from "../conteudo/autor";
import { useSinal } from "../farol-ao-vivo";
import { linkDoProjeto } from "../rota";

const TECNOLOGIAS = ["Python", "SQL", "BigQuery", "Airflow", "dbt", "Terraform", "NiFi", "CI/CD"];

const botao =
  "inline-flex h-12 items-center gap-2 rounded-md px-5 text-base font-medium no-underline transition-colors active:scale-[0.98]";
const secundario = `${botao} bg-white/12 text-white hover:bg-white/22`;

const entrada = (atraso: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: atraso, ease: [0.23, 1, 0.32, 1] as const },
});

/** Primeira tela: o nome, o que entrega, as tecnologias e o Farol ao vivo. Cabe sem rolar no computador. */
export default function Inicio() {
  const luz = useSinal();
  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col bg-noite text-white lg:min-h-svh">
      <nav
        aria-label="Principal"
        className="hidden gap-8 px-14 pt-8 text-base font-medium lg:flex xl:px-20 [&>a]:text-white [&>a]:no-underline [&>a:hover]:underline"
      >
        <a href="#/projetos">Projetos</a>
        <a href={linkDoProjeto("farol", null)}>Farol ao vivo</a>
        <a href={linkDoProjeto("trajetoria", null)}>Trajetória</a>
        <a href="#/pergunte">Pergunte à IA</a>
      </nav>

      <div className="flex flex-1 flex-col justify-center gap-8 px-5 py-8 md:gap-12 md:px-14 md:py-10 xl:px-20">
        <motion.h1
          {...entrada(0)}
          className="-ml-[0.05em] text-[clamp(3.6rem,min(15.4vw,31svh),17rem)] leading-[0.88] font-semibold tracking-[-0.045em]"
        >
          {AUTOR.nome}
        </motion.h1>
        <div className="grid gap-x-16 gap-y-9 lg:grid-cols-2">
          <motion.div {...entrada(0.12)}>
            <p className="text-2xl text-luz md:text-3xl">{AUTOR.cargo}</p>
            <p className="mt-3 max-w-[32ch] text-xl leading-snug md:text-2xl">{CHAMADA}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <a className={`${botao} bg-white text-noite hover:bg-white/88`} href="#/projetos">
                Ver projetos
                <ArrowRightIcon className="size-4" aria-hidden />
              </a>
              <a className={secundario} href={AUTOR.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a className={secundario} href={AUTOR.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </div>
          </motion.div>
          <motion.ul
            {...entrada(0.24)}
            aria-label="Tecnologias"
            className="flex max-w-[600px] flex-wrap content-start gap-x-7 gap-y-1 text-2xl leading-snug font-medium md:text-[32px]"
          >
            {TECNOLOGIAS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </motion.ul>
        </div>
      </div>

      <a
        href={linkDoProjeto("farol", null)}
        className="group grid gap-x-16 gap-y-1 bg-luz px-5 py-6 text-noite no-underline md:px-14 md:py-7 lg:grid-cols-2 lg:items-center xl:px-20"
      >
        <span className="flex items-center gap-3 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
          Farol, ao vivo
          <ArrowRightIcon
            className="size-7 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5"
            aria-hidden
          />
        </span>
        <span className="min-h-12 text-lg leading-snug lg:min-h-0" aria-live="polite">
          {luz?.texto ?? "Meu pipeline aberto, com dados públicos todo dia."}
        </span>
      </a>
    </div>
  );
}
