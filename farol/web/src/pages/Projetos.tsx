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
import { DesenhoDaMedida } from "../medida";
import { linkDoProjeto, useRota } from "../rota";

const PORID = new Map(CASOS.map((c) => [c.id, c]));
const DESTAQUE = new Map<string, Destaque>(DESTAQUES.flatMap((d) => d.itens).map((i) => [i.caso, i]));
const PRINCIPAIS = [...DESTAQUE.keys()];
const OUTROS = CASOS.map((c) => c.id).filter((id) => !DESTAQUE.has(id));

const numeroDe = (id: string) => DESTAQUE.get(id) ?? NUMEROS_OUTROS[id];

/** Uma linha por projeto: o nome e, do outro lado, o resultado. */
function Linhas({ ids, filtro }: { ids: string[]; filtro: string | null }) {
  return (
    <ul>
      {ids.map((id) => (
        <li key={id}>
          <a
            href={linkDoProjeto(id, filtro)}
            className="group -mx-4 grid gap-x-8 gap-y-0.5 rounded-lg px-4 py-4 text-foreground no-underline transition-colors hover:bg-ground md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-baseline"
          >
            <span className="text-xl leading-snug font-semibold tracking-tight group-hover:text-primary">
              {DESTAQUE.get(id)?.titulo ?? PORID.get(id)!.titulo}
            </span>
            <span className="text-base text-muted-foreground">
              {numeroDe(id).numero} {numeroDe(id).unidade}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Lista({ filtro }: { filtro: string | null }) {
  const escolhido = FILTROS.find((f) => f.chave === filtro);
  const passa = (id: string) => !escolhido || escolhido.casos.includes(id);
  const outros = OUTROS.filter(passa);
  const opcoes = [{ chave: null, titulo: "Todos" }, ...FILTROS];
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Projetos</h1>
      <nav aria-label="Filtrar projetos" className="mt-6 -ml-4 flex flex-wrap gap-1">
        {opcoes.map((o) => (
          <a
            key={o.titulo}
            href={linkDoProjeto(null, o.chave)}
            aria-current={o.chave === filtro ? "true" : undefined}
            className={cn(
              "flex h-11 items-center rounded-md px-4 text-base text-foreground/75 no-underline transition-colors hover:bg-ground hover:text-foreground",
              o.chave === filtro && "bg-accent font-medium text-foreground hover:bg-accent",
            )}
          >
            {o.titulo}
          </a>
        ))}
      </nav>
      <a
        href={linkDoProjeto("farol", filtro)}
        className="group relative isolate mt-8 mb-6 flex min-h-52 flex-col justify-end overflow-hidden rounded-xl bg-noite p-6 text-white no-underline md:min-h-60 md:p-8"
      >
        <img
          src="/fotos/farol-largo.webp"
          alt=""
          width={1990}
          height={1240}
          className="absolute inset-0 -z-10 size-full object-cover object-[90%_16%] transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
          Farol, ao vivo
        </span>
        <span className="mt-1 max-w-[20ch] text-base leading-snug md:max-w-none md:text-lg">
          Pipeline aberto com Airflow, dbt e Terraform
        </span>
      </a>
      <Linhas ids={[...PRINCIPAIS.filter(passa), ...(escolhido ? outros : [])]} filtro={filtro} />
      {!escolhido && (
        <details className="mt-2">
          <summary className="-mx-4 cursor-pointer rounded-lg px-4 py-4 text-base font-medium text-primary hover:underline">
            Outros {outros.length} projetos
          </summary>
          <Linhas ids={outros} filtro={filtro} />
        </details>
      )}
    </>
  );
}

function DetalheCaso({ caso }: { caso: Caso }) {
  const n = numeroDe(caso.id);
  const medida = DESTAQUE.get(caso.id)?.medida;
  const externo = caso.noFarol?.href.startsWith("http");
  const subtitulo = "mt-9 mb-2 text-xl font-semibold tracking-tight";
  return (
    <article className="max-w-[760px] text-[17px] leading-relaxed">
      <h1 className="text-3xl leading-[1.12] font-semibold tracking-tight text-balance md:text-4xl">
        {caso.titulo}
      </h1>
      <p className="mt-7 text-5xl leading-none font-semibold tracking-tight text-primary md:text-7xl">
        {n.numero}
      </p>
      <p className="mt-2 text-lg">{n.unidade}</p>
      {medida && (
        <div className="mt-8">
          <DesenhoDaMedida medida={medida} />
        </div>
      )}
      <h2 className={subtitulo}>O desafio</h2>
      <p>{caso.problema}</p>
      <h2 className={subtitulo}>O que eu fiz</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {caso.feito.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <h2 className={subtitulo}>Resultado</h2>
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
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Trajetória e formação</h1>
      {CARGOS.map((c) => (
        <section key={c.cargo} className="mt-9">
          <h2 className="text-xl font-semibold tracking-tight">{c.cargo}</h2>
          <p className="text-muted-foreground">{c.periodo}</p>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
            {c.itens.map((i) => (
              <li key={i.texto}>
                {i.texto}
                {i.caso && (
                  <>
                    {" "}
                    <a className="font-medium whitespace-nowrap" href={linkDoProjeto(i.caso, null)}>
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
        <h2 className="text-xl font-semibold tracking-tight">Formação</h2>
        {FORMACAO.map((f) => (
          <p key={f} className="mt-2">
            {f}
          </p>
        ))}
      </section>
    </article>
  );
}

/** A lista de projetos ou um projeto aberto: uma coisa de cada vez na tela. */
export default function Projetos() {
  const { caminho, parametros } = useRota();
  const filtro = FILTROS.some((f) => f.chave === parametros.get("filtro")) ? parametros.get("filtro") : null;
  // "#/experiencia" sem projeto é o endereço antigo da trajetória, ainda usado em links e pelo assistente.
  const pedido = parametros.get("caso") ?? (caminho === "experiencia" ? "trajetoria" : null);
  const aberto =
    pedido && (PORID.has(pedido) || pedido === "farol" || pedido === "trajetoria") ? pedido : null;

  // Cada projeto começa do topo; trocar só o filtro não mexe na rolagem.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [aberto]);

  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-10 pb-24 md:pt-14">
      {aberto && (
        <a
          href={linkDoProjeto(null, filtro)}
          className="mb-6 -ml-3 inline-flex h-11 items-center gap-2 rounded-md px-3 font-medium text-foreground no-underline hover:bg-ground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Projetos
        </a>
      )}
      <motion.div
        key={aberto ?? "lista"}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      >
        {!aberto ? (
          <Lista filtro={filtro} />
        ) : aberto === "farol" ? (
          <FarolAoVivo />
        ) : aberto === "trajetoria" ? (
          <Trajetoria />
        ) : (
          <DetalheCaso caso={PORID.get(aberto)!} />
        )}
      </motion.div>
    </div>
  );
}
