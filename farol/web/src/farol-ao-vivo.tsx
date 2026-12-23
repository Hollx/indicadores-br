import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import { useApi } from "./api";
import { Indisponivel, Status, quando } from "./componentes";
import { REPOSITORIO } from "./conteudo/autor";
import { formatarNumero } from "./graficos/escalas";
import { GraficosPrincipais } from "./graficos/principais";
import type { Etapa, ExecucaoDbt, LinhaIndicadores, PainelEtapas, Resumo } from "./tipos";

/** A pergunta que cada parada da rota responde, em linguagem simples. */
const PERGUNTA_DA_ETAPA: Record<string, string> = {
  extracao: "Os dados foram buscados no Banco Central?",
  bronze: "Chegaram ao banco de dados?",
  frescor: "Estão em dia?",
  silver: "Foram limpos e testados?",
  gold: "Estão prontos para análise?",
  visualizacao: "Viraram gráficos?",
};

const FUNDO_ETAPA: Partial<Record<Etapa["situacao"], string>> = {
  ok: "bg-[var(--positive)]",
  aviso: "bg-[var(--aviso-forte)]",
  falha: "bg-[var(--negative)]",
  rodando: "bg-primary",
};

/** O caminho do dado: seis paradas ligadas por uma linha que acende na ordem. */
function Rota({ etapas }: { etapas: Etapa[] }) {
  return (
    <ol className="mt-6 grid gap-x-6 gap-y-8 @md:grid-cols-2 @2xl:grid-cols-3">
      {etapas.map((e, i) => (
        <li key={e.id} className="min-w-0">
          <div className="h-2 overflow-hidden rounded-sm bg-foreground/10">
            <motion.div
              className={cn("h-full origin-left", FUNDO_ETAPA[e.situacao] ?? "bg-[var(--chart-cinza)]")}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, delay: i * 0.18, ease: "easeOut" }}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">{e.titulo}</h3>
            <Status situacao={e.situacao} />
          </div>
          <p className="mt-1.5 text-base">{PERGUNTA_DA_ETAPA[e.id] ?? e.descricao}</p>
        </li>
      ))}
    </ol>
  );
}

const PILHA = [
  { nome: "Apache Airflow", papel: "agenda e executa" },
  { nome: "dbt", papel: "transforma e testa" },
  { nome: "Google BigQuery", papel: "guarda as tabelas" },
  { nome: "Terraform", papel: "cria a infraestrutura" },
  { nome: "FastAPI", papel: "serve os dados às telas" },
  { nome: "React e TypeScript", papel: "telas e gráficos" },
  { nome: "DeepSeek", papel: "escreve as respostas do assistente" },
  { nome: "GitHub Actions", papel: "testa e publica cada mudança" },
];

/** A luz do farol é o estado real do pipeline. */
function sinal(painel: PainelEtapas | null, execucao: ExecucaoDbt | null) {
  if (!painel) return null;
  const airflow = painel.execucao_airflow;
  const falhou = painel.etapas.some((e) => e.situacao === "falha");
  if (falhou) return { aceso: false, texto: "Farol em alerta: uma etapa do pipeline falhou." };
  if (airflow?.situacao === "rodando") return { aceso: true, texto: "O pipeline está rodando agora." };
  const testes = execucao ? ` e ${execucao.testes.ok} de ${execucao.testes.total} testes passaram` : "";
  return {
    aceso: true,
    texto: airflow ? `Farol aceso: o pipeline rodou ${quando(airflow.inicio)}${testes}.` : "Farol aceso.",
  };
}

/** O estado do pipeline em uma frase. Nulo enquanto carrega ou sem resposta da API. */
export function useSinal() {
  const painel = useApi<PainelEtapas>("/etapas");
  const execucao = useApi<ExecucaoDbt>("/qualidade/execucao");
  return sinal(painel.dados, execucao.dados);
}

/** Cada tela do Farol com o que ela mostra agora. */
function Telas() {
  const etapas = useApi<PainelEtapas>("/etapas").dados?.execucao_airflow;
  const testes = useApi<ExecucaoDbt>("/qualidade/execucao").dados?.testes;
  const resumo = useApi<Resumo>("/governanca/resumo").dados;
  const telas = [
    {
      href: "#/indicadores",
      titulo: "Indicadores",
      texto: "Juros, inflação, dólar e o acerto das previsões",
    },
    {
      href: "#/execucoes",
      titulo: "Execuções",
      texto: etapas ? `A última foi ${quando(etapas.inicio)}` : "Quando o pipeline rodou e quanto levou",
    },
    {
      href: "#/qualidade",
      titulo: "Qualidade",
      texto: testes ? `${testes.ok} de ${testes.total} testes passaram` : "Os testes de cada tabela",
    },
    {
      href: "#/catalogo",
      titulo: "Catálogo",
      texto: resumo
        ? `${resumo.recursos} tabelas e fontes, ${formatarNumero(resumo.pct_colunas_documentadas, 0)}% das colunas documentadas`
        : "O que há em cada tabela",
    },
    { href: "#/linhagem", titulo: "Linhagem", texto: "O caminho do dado, da API ao gráfico" },
  ];
  return (
    <ul className="mt-4">
      {telas.map((t) => (
        <li key={t.href}>
          <a
            href={t.href}
            className="group -mx-4 grid gap-x-8 gap-y-0.5 rounded-lg px-4 py-4 text-foreground no-underline transition-colors hover:bg-ground @2xl:grid-cols-[1fr_2fr] @2xl:items-baseline"
          >
            <span className="flex items-center gap-2 text-xl font-semibold tracking-tight group-hover:text-primary">
              {t.titulo}
              <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
            </span>
            <span className="text-base text-muted-foreground">{t.texto}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** O Farol como projeto em destaque: os gráficos, as telas, o pipeline agora e como foi feito. */
export function FarolAoVivo() {
  const painel = useApi<PainelEtapas>("/etapas");
  const indicadores = useApi<LinhaIndicadores[]>("/dados/indicadores");
  const luz = useSinal();
  const subtitulo = "text-2xl font-semibold tracking-tight md:text-3xl";

  return (
    <article className="@container">
      {/* Espaço estreito: foto em cima e texto embaixo. Largo: texto sobre o céu, ao lado da torre. */}
      <header className="relative isolate flex flex-col justify-end overflow-hidden rounded-xl bg-noite p-6 pt-60 text-white @xl:min-h-[380px] @xl:p-9">
        <motion.img
          src="/fotos/farol-largo.webp"
          alt="Farol aceso à noite, sob um céu estrelado"
          width={1990}
          height={1240}
          fetchPriority="high"
          className={cn(
            "absolute inset-x-0 top-0 -z-10 h-54 w-full object-cover object-[82%_22%] @xl:h-full @xl:object-[82%_30%]",
            luz && !luz.aceso && "brightness-50 saturate-50",
          )}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: "easeOut" }}
        />
        <h1 className="text-3xl leading-[1.05] font-semibold tracking-tight @xl:max-w-[11ch] @xl:text-5xl">
          Farol, meu pipeline aberto
        </h1>
        <p className="mt-4 text-lg @xl:max-w-[30ch] leading-snug">
          Busca juros, inflação e dólar no Banco Central todo dia, testa e publica.
        </p>
        <p className="mt-4 min-h-12 text-base @xl:max-w-[34ch]" aria-live="polite">
          {luz && (
            <a className="text-white underline-offset-4" href="#/execucoes">
              {luz.texto}
            </a>
          )}
        </p>
      </header>

      <section className="mt-6" aria-label="Gráficos">
        {indicadores.erro ? (
          <Indisponivel erro={indicadores.erro} oQue="A série de indicadores" />
        ) : (
          <div className="min-h-[360px]">
            {indicadores.dados && <GraficosPrincipais dados={indicadores.dados} />}
          </div>
        )}
      </section>

      <section className="mt-14" aria-labelledby="telas-titulo">
        <h2 id="telas-titulo" className={subtitulo}>
          Veja por dentro
        </h2>
        <Telas />
      </section>

      <section className="mt-14" aria-labelledby="rota-titulo">
        <h2 id="rota-titulo" className={subtitulo}>
          O pipeline, agora
        </h2>
        {painel.erro ? (
          <Indisponivel erro={painel.erro} oQue="A situação do pipeline" />
        ) : (
          <div className="min-h-[260px]">{painel.dados && <Rota etapas={painel.dados.etapas} />}</div>
        )}
      </section>

      <section className="mt-14" aria-labelledby="pilha-titulo">
        <h2 id="pilha-titulo" className={subtitulo}>
          Como foi construído
        </h2>
        <p className="mt-3 max-w-[64ch] text-base leading-relaxed">
          Servidor próprio e o nível gratuito do BigQuery.{" "}
          <a className="font-medium" href={REPOSITORIO} target="_blank" rel="noreferrer">
            Veja o código no GitHub
          </a>
          .
        </p>
        <dl className="mt-5">
          {PILHA.map((p) => (
            <div
              key={p.nome}
              className="grid gap-x-6 rounded-lg px-4 py-3 text-base odd:bg-ground sm:grid-cols-[1fr_2fr]"
            >
              <dt className="font-semibold">{p.nome}</dt>
              <dd>{p.papel}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">
          Foto:{" "}
          <a href="https://unsplash.com/photos/Pn6iimgM-wo" target="_blank" rel="noreferrer">
            Joshua Hibbert, Unsplash
          </a>{" "}
          (editada).
        </p>
      </section>
    </article>
  );
}
