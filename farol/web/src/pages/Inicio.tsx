import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { AUTOR, CHAMADA } from "../conteudo/autor";
import { useSinal } from "../farol-ao-vivo";
import { linkDoProjeto } from "../rota";

const TECNOLOGIAS = ["Python", "SQL", "BigQuery", "Airflow", "dbt", "Terraform", "NiFi", "CI/CD"];

const botao =
  "inline-flex h-12 items-center gap-2 rounded-md px-5 text-base font-medium no-underline transition-colors active:scale-[0.98]";

/** Primeira tela: quem é, o que entrega, o Farol ao vivo e as tecnologias. Cabe sem rolar no computador. */
export default function Inicio() {
  const luz = useSinal();
  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col bg-noite text-white lg:min-h-svh">
      <div className="relative isolate flex flex-1 flex-col overflow-hidden">
        <motion.img
          src="/fotos/farol-largo.webp"
          alt="Farol aceso à noite, sob um céu estrelado"
          width={1990}
          height={1240}
          fetchPriority="high"
          className="h-56 w-full object-cover object-[82%_20%] md:h-96 lg:absolute lg:inset-0 lg:-z-10 lg:h-full lg:object-[82%_25%]"
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: "easeOut" }}
        />
        <nav
          aria-label="Principal"
          className="hidden gap-8 px-14 pt-8 text-base font-medium lg:flex xl:px-20 [&>a]:text-white [&>a]:no-underline [&>a:hover]:underline"
        >
          <a href="#/projetos">Projetos</a>
          <a href={linkDoProjeto("farol", null)}>Farol ao vivo</a>
          <a href={linkDoProjeto("trajetoria", null)}>Trajetória</a>
          <a href="#/pergunte">Pergunte à IA</a>
        </nav>
        <div className="flex flex-1 flex-col justify-center bg-noite px-5 py-8 lg:bg-transparent md:px-14 md:py-12 xl:px-20">
          <h1 className="text-[44px] leading-none font-semibold tracking-tight md:text-7xl xl:text-[88px]">
            {AUTOR.nome}
          </h1>
          <p className="mt-3 text-2xl text-luz md:text-3xl">{AUTOR.cargo}</p>
          <p className="mt-5 max-w-[30ch] text-xl leading-snug md:text-2xl">{CHAMADA}</p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <a className={`${botao} bg-luz text-noite hover:bg-luz/90`} href="#/projetos">
              Ver projetos
              <ArrowRightIcon className="size-4" aria-hidden />
            </a>
            <a
              className={`${botao} bg-[#24405c] text-white hover:bg-[#305476]`}
              href={AUTOR.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a
              className={`${botao} bg-[#24405c] text-white hover:bg-[#305476]`}
              href={AUTOR.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="grid gap-x-16 gap-y-8 px-5 pt-4 pb-10 md:px-14 md:pt-10 lg:grid-cols-2 xl:px-20">
        <a href={linkDoProjeto("farol", null)} className="group block text-white no-underline">
          <span className="flex items-center gap-3 text-3xl leading-tight font-semibold tracking-tight group-hover:underline md:text-4xl">
            Farol, ao vivo
            <ArrowRightIcon className="size-7 shrink-0 text-luz" aria-hidden />
          </span>
          <span className="mt-2 block min-h-14 max-w-[44ch] text-lg leading-snug" aria-live="polite">
            {luz?.texto ?? "Meu pipeline aberto, com dados públicos todo dia."}
          </span>
        </a>
        <ul
          aria-label="Tecnologias"
          className="flex max-w-[560px] flex-wrap content-start gap-x-7 gap-y-1.5 text-2xl leading-snug font-medium md:text-[28px]"
        >
          {TECNOLOGIAS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
