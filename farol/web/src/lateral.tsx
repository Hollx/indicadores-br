import { cn } from "@/lib/utils";

import { AUTOR, CASOS, CHAMADA, FILTROS } from "./conteudo/autor";
import { linkDaBancada } from "./rota";

/** Quem é, o que faz e como falar. O nome é o h1 na página inicial. */
export function Perfil({ titulo: Titulo }: { titulo: "h1" | "p" }) {
  const botao =
    "inline-flex h-11 items-center rounded-md px-4 text-[15px] font-medium no-underline transition-colors active:scale-[0.98]";
  const claro = cn(botao, "lg:flex-1 lg:justify-center bg-white/14 text-white hover:bg-white/24");
  return (
    <div>
      <Titulo className="text-[32px] leading-[1.08] font-semibold tracking-tight">{AUTOR.nome}</Titulo>
      <p className="mt-1 text-lg text-luz">{AUTOR.cargo}</p>
      <p className="mt-4 text-base leading-relaxed">{CHAMADA}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a
          className={cn(botao, "bg-luz text-noite hover:bg-luz/90 lg:w-full lg:justify-center")}
          href="#/pergunte"
        >
          Pergunte à IA
        </a>
        <a className={claro} href={AUTOR.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className={claro} href={AUTOR.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </div>
  );
}

/** Os cinco pedidos mais comuns das vagas; cada um mostra só os projetos que provam. */
export function Filtros({ filtro, caso }: { filtro: string | null; caso: string | null }) {
  const opcoes: { id: string | null; titulo: string; total: number }[] = [
    { id: null, titulo: "Todos os projetos", total: CASOS.length + 1 },
    ...FILTROS.map((f) => ({ id: f.chave, titulo: f.titulo, total: f.casos.length })),
  ];
  return (
    <nav aria-label="Filtrar projetos">
      <p className="mb-2 font-semibold">O que você procura?</p>
      <ul className="flex flex-wrap gap-1.5 lg:-mx-3 lg:flex-col lg:gap-0.5">
        {opcoes.map((o) => {
          const lista = FILTROS.find((f) => f.chave === o.id)?.casos;
          // Mantém aberto o projeto atual se ele também passa no filtro novo.
          const manter = caso && (!lista || lista.includes(caso)) ? caso : null;
          const ativo = o.id === filtro;
          return (
            <li key={o.titulo}>
              <a
                href={linkDaBancada(manter, o.id)}
                aria-current={ativo ? "true" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-2.5 rounded-md bg-white/10 px-3 text-[15px] text-white no-underline transition-colors hover:bg-white/18 lg:bg-transparent lg:text-base",
                  ativo && "bg-white font-semibold text-noite hover:bg-white lg:bg-white",
                )}
              >
                {o.titulo}
                <span className="tabular-nums">{o.total}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
