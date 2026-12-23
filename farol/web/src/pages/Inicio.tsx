import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { AUTOR, CHAMADA, DESTAQUES } from "../conteudo/autor";
import { useSinal } from "../farol-ao-vivo";
import { linkDaBancada } from "../rota";

/** Um resultado de cada frente: custo, IA e automação. O resto fica em Projetos. */
const RESULTADOS = [
  { caso: "materializacao", texto: "por consulta, num relatório que lia 79,9 GB" },
  { caso: "assistente", texto: "consultas certas na IA que responde sobre os dados" },
  { caso: "painel-status", texto: "entre cargas, num painel que atualizava uma vez por dia" },
].map((r) => ({ ...r, numero: DESTAQUES.flatMap((d) => d.itens).find((i) => i.caso === r.caso)!.numero }));

const botao =
  "inline-flex h-12 items-center gap-2 rounded-md px-5 text-base font-medium no-underline transition-colors active:scale-[0.98]";

/** Primeira tela: quem é, o que entrega, três provas e para onde ir. Cabe sem rolar no computador. */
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
          <a href={linkDaBancada("farol", null)}>Farol ao vivo</a>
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

      <section aria-label="Resultados" className="px-5 pt-2 pb-8 md:px-14 md:pt-8 xl:px-20">
        <ul className="grid gap-x-10 gap-y-2 md:grid-cols-3">
          {RESULTADOS.map((r) => (
            <li key={r.caso}>
              <a
                href={linkDaBancada(r.caso, null)}
                className="group -mx-3 block rounded-lg px-3 py-3 text-white no-underline transition-colors hover:bg-white/10"
              >
                <span className="block text-4xl leading-none font-semibold tracking-tight md:text-5xl">
                  {r.numero}
                </span>
                <span className="mt-2 block max-w-[28ch] text-lg leading-snug group-hover:underline">
                  {r.texto}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 min-h-6 text-base text-white/80" aria-live="polite">
          {luz && (
            <a className="text-white/80 underline-offset-4" href={linkDaBancada("farol", null)}>
              {luz.texto}
            </a>
          )}
        </p>
      </section>
    </div>
  );
}
