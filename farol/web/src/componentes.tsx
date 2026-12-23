import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { Situacao } from "./tipos";

/** Status em palavras simples, entendíveis por quem não é da área. */
export const ROTULO_SITUACAO: Record<Situacao, string> = {
  ok: "Ok",
  aviso: "Atenção",
  falha: "Problema",
  rodando: "Rodando agora",
  sem_dados: "Sem dados",
  ignorado: "Ignorado",
};

const COR_SITUACAO: Record<Situacao, string> = {
  ok: "bg-[var(--pill-positive-bg)] text-[var(--pill-positive-ink)]",
  aviso: "bg-[var(--pill-warning-bg)] text-[var(--pill-warning-ink)]",
  falha: "bg-[var(--pill-negative-bg)] text-[var(--pill-negative-ink)]",
  rodando: "bg-[var(--pill-info-bg)] text-[var(--pill-info-ink)]",
  sem_dados: "bg-[var(--pill-neutral-bg)] text-[var(--pill-neutral-ink)]",
  ignorado: "bg-[var(--pill-neutral-bg)] text-[var(--pill-neutral-ink)]",
};

export function Status({ situacao, rotulo }: { situacao: Situacao; rotulo?: string }) {
  return (
    <Badge className={cn("rounded-md px-2 py-0.5 text-[13px]", COR_SITUACAO[situacao])}>
      {rotulo ?? ROTULO_SITUACAO[situacao] ?? situacao}
    </Badge>
  );
}

/** Linha de números: rótulo, valor grande e contexto, sem ícones. */
export function Cartoes({ children }: { children: ReactNode }) {
  return (
    <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-x-6 gap-y-7 rounded-xl bg-ground p-6 md:px-8">
      {children}
    </dl>
  );
}

export function Cartao({
  rotulo,
  valor,
  detalhe,
}: {
  rotulo: ReactNode;
  valor: ReactNode;
  detalhe?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-[15px] font-medium">{rotulo}</dt>
      <dd className="mt-1 text-4xl leading-tight font-medium tracking-tight tabular-nums [&_small]:ml-0.5 [&_small]:text-base [&_small]:font-normal [&_small]:tracking-normal">
        {valor}
      </dd>
      {detalhe && <dd className="mt-1 text-sm text-muted-foreground">{detalhe}</dd>}
    </div>
  );
}

/** Cabeçalho de cada tela: título, a resposta em uma frase e a explicação recolhível. */
export function TituloTela({
  titulo,
  achado,
  acao,
  grande,
  children,
}: {
  titulo: string;
  /** Título de página de leitura; as telas do Farol usam o tamanho normal. */
  grande?: boolean;
  achado?: ReactNode;
  acao?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1
          className={cn(
            "leading-tight font-semibold tracking-tight",
            grande ? "text-5xl md:text-7xl" : "text-3xl",
          )}
        >
          {titulo}
        </h1>
        {acao}
      </div>
      {achado && (
        <p className="mt-4 max-w-[68ch] text-lg leading-relaxed [&_[data-slot=badge]]:mr-2.5 [&_[data-slot=badge]]:align-[2px]">
          {achado}
        </p>
      )}
      {children}
    </header>
  );
}

/** Tela esperando os dados: o título já fica no lugar, para nada pular quando eles chegam. */
export function Carregando({ titulo }: { titulo: string }) {
  return (
    <>
      <TituloTela titulo={titulo} achado="Carregando…" />
      <div className="mt-8 h-[60vh] rounded-xl bg-ground motion-safe:animate-pulse" aria-hidden />
    </>
  );
}

export function Painel({
  titulo,
  descricao,
  children,
  acao,
}: {
  titulo: string;
  descricao?: ReactNode;
  children: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <section className="mt-6 min-w-0 rounded-xl border bg-card p-5 md:p-6">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{titulo}</h2>
          {descricao && <p className="mt-1 max-w-[70ch] text-[15px] text-muted-foreground">{descricao}</p>}
        </div>
        {acao}
      </header>
      {children}
    </section>
  );
}

export function Indisponivel({ erro, oQue }: { erro: string | null; oQue?: string }) {
  return (
    <p className="mt-4 rounded-lg bg-secondary px-4 py-3.5 text-foreground">
      {oQue ?? "Esta informação"} não está disponível agora{erro ? ` (${erro})` : ""}.
    </p>
  );
}

export function dataHora(texto: string | null | undefined): string {
  if (!texto) return "—";
  return new Date(texto).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

/** "hoje às 06:03", "ontem às 06:01" ou "21/11 às 06:00", no fuso de quem lê. */
export function quando(texto: string | null | undefined): string {
  if (!texto) return "—";
  const d = new Date(texto);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === hoje.toDateString()) return `hoje às ${hora}`;
  if (d.toDateString() === ontem.toDateString()) return `ontem às ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${hora}`;
}

export function duracao(segundos: number | null | undefined): string {
  if (segundos === null || segundos === undefined) return "—";
  if (segundos < 60) return `${Math.round(segundos)} s`;
  const min = Math.floor(segundos / 60);
  const seg = Math.round(segundos % 60);
  return seg ? `${min} min ${seg} s` : `${min} min`;
}
