import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";

import { cn } from "@/lib/utils";

import {
  CARGOS,
  CASOS,
  DESTAQUES,
  FILTROS,
  FORMACAO,
  NUMEROS_OUTROS,
  type Caso,
  type Destaque,
} from "../conteudo/autor";
import { FarolAoVivo } from "../farol-ao-vivo";
import { Filtros, Perfil } from "../lateral";
import { DesenhoDaMedida } from "../medida";
import { linkDaBancada, useRota } from "../rota";

const PORID = new Map(CASOS.map((c) => [c.id, c]));
const DESTAQUE = new Map<string, Destaque>(DESTAQUES.flatMap((d) => d.itens).map((i) => [i.caso, i]));
const PRINCIPAIS = [...DESTAQUE.keys()];
const OUTROS = CASOS.map((c) => c.id).filter((id) => !DESTAQUE.has(id));

const numeroDe = (id: string) => DESTAQUE.get(id) ?? NUMEROS_OUTROS[id];

function ItemCaso({ id, ativo, filtro }: { id: string; ativo: boolean; filtro: string | null }) {
  const n = numeroDe(id);
  return (
    <li>
      <a
        href={linkDaBancada(id, filtro)}
        aria-current={ativo ? "true" : undefined}
        className={cn(
          "block rounded-lg px-4 py-3.5 text-foreground no-underline transition-colors hover:bg-background/60",
          ativo && "lg:bg-background lg:hover:bg-background",
        )}
      >
        <span className="block text-[26px] leading-tight font-semibold tracking-tight">{n.numero}</span>
        <span className="block text-sm text-muted-foreground">{n.unidade}</span>
        <span className="mt-1 block leading-snug font-medium">
          {DESTAQUE.get(id)?.titulo ?? PORID.get(id)!.titulo}
        </span>
      </a>
    </li>
  );
}

function Lista({ atual, filtro }: { atual: string; filtro: string | null }) {
  const escolhido = FILTROS.find((f) => f.chave === filtro);
  const passa = (id: string) => !escolhido || escolhido.casos.includes(id);
  const itens = (ids: string[]) =>
    ids.filter(passa).map((id) => <ItemCaso key={id} id={id} ativo={id === atual} filtro={filtro} />);
  const outros = itens(OUTROS);
  return (
    <nav aria-label="Projetos">
      <h2 className="px-4 text-xl font-semibold tracking-tight">
        {escolhido ? escolhido.titulo : "Projetos em destaque"}
      </h2>
      <a
        href={linkDaBancada("farol", filtro)}
        aria-current={atual === "farol" ? "true" : undefined}
        className={cn(
          "group relative isolate mt-4 mb-3 flex min-h-36 flex-col justify-end overflow-hidden rounded-lg bg-noite p-4 text-white no-underline",
          atual === "farol" && "lg:ring-3 lg:ring-luz",
        )}
      >
        <img
          src="/fotos/farol-largo.webp"
          alt=""
          width={1990}
          height={1240}
          className="absolute inset-0 -z-10 size-full object-cover object-[90%_24%] transition-transform duration-500 group-hover:scale-105"
        />
        <span className="text-[26px] leading-tight font-semibold tracking-tight">Farol, ao vivo</span>
        <span className="max-w-[24ch] text-[15px] lg:max-w-[17ch] xl:max-w-[24ch] leading-snug">
          Pipeline aberto com Airflow, dbt, BigQuery e Terraform
        </span>
      </a>
      <ul className="flex flex-col gap-0.5">{itens(PRINCIPAIS)}</ul>
      {outros.length > 0 &&
        (escolhido ? (
          <ul className="flex flex-col gap-0.5">{outros}</ul>
        ) : (
          <details className="mt-3" open={OUTROS.includes(atual) || undefined}>
            <summary className="cursor-pointer rounded-lg px-4 py-3 font-medium text-primary hover:underline">
              Outros {outros.length} projetos
            </summary>
            <ul className="flex flex-col gap-0.5">{outros}</ul>
          </details>
        ))}
      <a
        href={linkDaBancada("trajetoria", filtro)}
        aria-current={atual === "trajetoria" ? "true" : undefined}
        className={cn(
          "mt-1 block rounded-lg px-4 py-3 font-medium text-foreground no-underline hover:bg-background/60",
          atual === "trajetoria" && "lg:bg-background",
        )}
      >
        Trajetória e formação
      </a>
    </nav>
  );
}

function DetalheCaso({ caso }: { caso: Caso }) {
  const n = numeroDe(caso.id);
  const medida = DESTAQUE.get(caso.id)?.medida;
  const externo = caso.noFarol?.href.startsWith("http");
  const h3 = "mt-9 mb-2 text-xl font-semibold tracking-tight";
  return (
    <article className="max-w-[760px] text-[17px] leading-relaxed">
      <h2 className="text-3xl leading-[1.12] font-semibold tracking-tight text-balance md:text-4xl">
        {caso.titulo}
      </h2>
      <p className="mt-7 text-5xl leading-none font-semibold tracking-tight text-primary md:text-7xl">
        {n.numero}
      </p>
      <p className="mt-2 text-lg">{n.unidade}</p>
      {medida && (
        <div className="mt-8">
          <DesenhoDaMedida medida={medida} />
        </div>
      )}
      <h3 className={h3}>O desafio</h3>
      <p>{caso.problema}</p>
      <h3 className={h3}>O que eu fiz</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {caso.feito.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <h3 className={h3}>Resultado</h3>
      <p className="rounded-lg bg-ground px-5 py-4">{caso.resultado}</p>
      <p className="mt-5 text-muted-foreground">{caso.ferramentas.join(", ")}</p>
      {caso.noFarol && (
        <a
          className="mt-4 inline-flex items-center gap-1.5 font-medium text-primary"
          href={caso.noFarol.href}
          {...(externo ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {caso.noFarol.texto}
          <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
        </a>
      )}
      <p className="mt-10 text-base text-muted-foreground">
        O código e os dados deste projeto são da empresa. Aqui ficam o problema, a solução e o resultado, sem
        nomes de clientes.
      </p>
    </article>
  );
}

function Trajetoria() {
  return (
    <article className="max-w-[760px] text-[17px] leading-relaxed">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Trajetória e formação</h2>
      {CARGOS.map((c) => (
        <section key={c.cargo} className="mt-9">
          <h3 className="text-xl font-semibold tracking-tight">{c.cargo}</h3>
          <p className="text-muted-foreground">{c.periodo}</p>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
            {c.itens.map((i) => (
              <li key={i.texto}>
                {i.texto}
                {i.caso && (
                  <>
                    {" "}
                    <a className="font-medium whitespace-nowrap" href={linkDaBancada(i.caso, null)}>
                      Ver o projeto
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
          {c.ferramentas && (
            <p className="mt-3 text-muted-foreground">{c.ferramentas.replaceAll(" · ", ", ")}</p>
          )}
        </section>
      ))}
      <section className="mt-9">
        <h3 className="text-xl font-semibold tracking-tight">Formação</h3>
        {FORMACAO.map((f) => (
          <p key={f} className="mt-2">
            {f}
          </p>
        ))}
      </section>
    </article>
  );
}

/** Página inicial: a lista de projetos e o projeto aberto ao lado. No celular, um de cada vez. */
export default function Bancada() {
  const { caminho, parametros } = useRota();
  const filtro = FILTROS.some((f) => f.chave === parametros.get("filtro")) ? parametros.get("filtro") : null;
  // "#/experiencia" sem projeto é o endereço antigo da trajetória, ainda usado em links e pelo assistente.
  const pedido = parametros.get("caso") ?? (caminho === "experiencia" ? "trajetoria" : null);
  const aberto =
    pedido && (PORID.has(pedido) || pedido === "farol" || pedido === "trajetoria") ? pedido : null;
  const atual = aberto ?? "farol";

  // Projeto novo começa do topo; no celular isso também vale ao abrir e fechar.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [aberto]);

  return (
    <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
      <div
        className={cn(
          "bg-ground lg:sticky lg:top-0 lg:block lg:h-svh lg:overflow-y-auto lg:[scrollbar-width:thin]",
          aberto && "hidden",
        )}
      >
        <div className="bg-noite px-5 pt-3 pb-7 text-white lg:hidden">
          <Perfil titulo="h1" />
          <div className="mt-6">
            <Filtros filtro={filtro} caso={null} />
          </div>
        </div>
        <div className="px-3 pt-7 pb-10">
          <Lista atual={atual} filtro={filtro} />
        </div>
      </div>
      <div className={cn("px-5 pt-6 pb-20 lg:block lg:px-8 lg:pt-10 xl:px-14", !aberto && "hidden")}>
        <a
          href={linkDaBancada(null, filtro)}
          className="mb-6 inline-flex h-11 items-center gap-2 rounded-md bg-secondary px-4 font-medium text-foreground no-underline lg:hidden"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Todos os projetos
        </a>
        <motion.div
          key={atual}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        >
          {atual === "farol" ? (
            <FarolAoVivo />
          ) : atual === "trajetoria" ? (
            <Trajetoria />
          ) : (
            <DetalheCaso caso={PORID.get(atual)!} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
