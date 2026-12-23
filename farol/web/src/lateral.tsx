import { cn } from "@/lib/utils";

import { AUTOR, CASOS, FILTROS } from "./conteudo/autor";
import { linkDaBancada } from "./rota";

/** Nome e cargo, com volta para a tela inicial. */
export function Perfil() {
  return (
    <a href="#/inicio" className="block text-white no-underline">
      <span className="block text-[28px] leading-[1.08] font-semibold tracking-tight">{AUTOR.nome}</span>
      <span className="mt-1 block text-[17px] text-luz">{AUTOR.cargo}</span>
    </a>
  );
}

export function Contatos() {
  const link = "py-1.5 text-white/85 underline-offset-4 hover:text-white";
  return (
    <div className="mt-auto flex flex-col text-[15px]">
      <a className={link} href="#/pergunte">
        Pergunte à IA
      </a>
      <a className={link} href={AUTOR.linkedin} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
      <a className={link} href={AUTOR.github} target="_blank" rel="noreferrer">
        GitHub
      </a>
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
                <span className="tabular-nums opacity-70">{o.total}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
