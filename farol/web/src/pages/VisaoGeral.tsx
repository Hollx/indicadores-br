import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useApi } from "../api";
import { Assistente } from "../assistente";
import { Cartao, Cartoes, Indisponivel, Status, quando } from "../componentes";
import { CHAMADA, DESTAQUES, REPOSITORIO } from "../conteudo/autor";
import { Termo } from "../glossario";
import { data, formatarNumero, rotuloMes } from "../graficos/escalas";
import { DesenhoDaMedida } from "../medida";
import { Surge } from "../movimento";
import type { Etapa, ExecucaoDbt, LinhaIndicadores, PainelEtapas, Resumo } from "../tipos";

/** A pergunta que cada parada da rota responde, em linguagem simples. */
const PERGUNTA_DA_ETAPA: Record<string, string> = {
  extracao: "Os dados foram buscados no Banco Central?",
  bronze: "Chegaram ao banco de dados?",
  frescor: "Estão em dia?",
  silver: "Foram limpos e testados?",
  gold: "Estão prontos para análise?",
  visualizacao: "Viraram gráficos?",
};

function frase(painel: PainelEtapas, execucaoDbt: ExecucaoDbt | null) {
  const problemas = painel.etapas.filter((e) => e.situacao === "falha");
  const atencao = painel.etapas.filter((e) => e.situacao === "aviso");
  const rodando = painel.execucao_airflow?.situacao === "rodando";
  const quandoRodou = painel.execucao_airflow ? quando(painel.execucao_airflow.inicio) : null;
  const testes = execucaoDbt
    ? `${execucaoDbt.testes.ok} de ${execucaoDbt.testes.total} testes de qualidade passaram`
    : null;

  if (problemas.length) {
    return (
      <>
        <Status situacao="falha" />
        {`${problemas.map((e) => e.titulo).join(" e ")} ${problemas.length > 1 ? "tiveram" : "teve"} problema na última execução. `}
        Os detalhes estão na rota abaixo.
      </>
    );
  }
  if (rodando) {
    return (
      <>
        <Status situacao="rodando" />O pipeline está rodando agora (começou {quandoRodou}).
        {testes && ` Na execução anterior, ${testes}.`}
      </>
    );
  }
  if (atencao.length) {
    return (
      <>
        <Status situacao="aviso" />
        {`Pede atenção: ${atencao.map((e) => e.titulo.toLowerCase()).join(" e ")}. `}
        {quandoRodou && `O pipeline rodou ${quandoRodou}.`}
      </>
    );
  }
  return (
    <>
      <Status situacao="ok" rotulo="Tudo certo" />
      {quandoRodou ? `O pipeline rodou ${quandoRodou}` : "O pipeline está em dia"}
      {testes ? ` e ${testes}.` : "."}
    </>
  );
}

const FUNDO_ETAPA: Partial<Record<Etapa["situacao"], string>> = {
  ok: "bg-[var(--positive)]",
  aviso: "bg-[var(--aviso-forte)]",
  falha: "bg-[var(--negative)]",
  rodando: "bg-primary",
};

/** O caminho do dado: seis paradas ligadas por uma linha que acende na ordem. */
function Rota({ etapas }: { etapas: Etapa[] }) {
  return (
    <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
      {etapas.map((e, i) => (
        <li key={e.id} className="min-w-0">
          <div className="h-2 overflow-hidden rounded-sm bg-foreground/10">
            <motion.div
              className={cn("h-full origin-left", FUNDO_ETAPA[e.situacao] ?? "bg-[var(--chart-cinza)]")}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.18, ease: "easeOut" }}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">{e.titulo}</h3>
            <Status situacao={e.situacao} />
          </div>
          <p className="mt-1.5 text-base">{PERGUNTA_DA_ETAPA[e.id] ?? e.descricao}</p>
          <ul className="mt-3 flex flex-col gap-1 text-[15px] text-muted-foreground">
            {(e.detalhes.length ? e.detalhes.slice(0, 3) : ["Sem informação"]).map((d) => (
              <li key={d} className="[overflow-wrap:anywhere]">
                {d}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function ultimo(linhas: LinhaIndicadores[], campo: keyof LinhaIndicadores) {
  for (let i = linhas.length - 1; i >= 0; i--) {
    const v = linhas[i][campo];
    if (typeof v === "number") return { valor: v, mes: linhas[i].mes };
  }
  return { valor: null, mes: null };
}

function Hoje() {
  const { dados, erro, carregando } = useApi<LinhaIndicadores[]>("/dados/indicadores");
  if (carregando) return <p className="estado">Carregando…</p>;
  if (erro || !dados) return <Indisponivel erro={erro} oQue="O resumo dos indicadores" />;
  const selic = ultimo(dados, "selic_meta_media");
  const ipca = ultimo(dados, "ipca_acumulado_12m");
  const dolar = ultimo(dados, "dolar_compra_medio");
  const juro = selic.valor !== null && ipca.valor !== null ? selic.valor - ipca.valor : null;
  const mes = (m: string | null) => (m ? rotuloMes(data(m)) : "—");
  return (
    <Cartoes>
      <Cartao
        rotulo={<Termo id="selic">Juros (Selic)</Termo>}
        valor={
          <>
            {formatarNumero(selic.valor)}
            <small>% ao ano</small>
          </>
        }
        detalhe={`média de ${mes(selic.mes)}`}
      />
      <Cartao
        rotulo={<Termo id="ipca">Inflação em 12 meses</Termo>}
        valor={
          <>
            {formatarNumero(ipca.valor)}
            <small>%</small>
          </>
        }
        detalhe={`IPCA até ${mes(ipca.mes)}`}
      />
      <Cartao
        rotulo="Juro real"
        valor={
          <>
            {formatarNumero(juro)}
            <small>p.p.</small>
          </>
        }
        detalhe="Selic menos a inflação de 12 meses"
      />
      <Cartao
        rotulo="Dólar"
        valor={
          <>
            <small>R$</small> {formatarNumero(dolar.valor)}
          </>
        }
        detalhe={`média de ${mes(dolar.mes)}`}
      />
    </Cartoes>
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

const SUGESTOES = [
  "Que projetos de redução de custo o Diego fez?",
  "Ele já trabalhou com IA em produção?",
  "O pipeline do Farol rodou hoje?",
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

function Abertura({ painel, execucao }: { painel: PainelEtapas | null; execucao: ExecucaoDbt | null }) {
  const luz = sinal(painel, execucao);
  const entra = (atraso: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: atraso, ease: [0.23, 1, 0.32, 1] as const },
  });
  return (
    <section className="relative isolate flex min-h-[calc(100svh-64px)] flex-col justify-end overflow-hidden bg-noite text-white md:max-h-[860px] md:min-h-[min(calc(100svh-64px),860px)]">
      <picture>
        <source media="(min-width: 768px)" srcSet="/fotos/farol-largo.webp" />
        <motion.img
          src="/fotos/farol-alto.webp"
          alt="Farol aceso à noite, sob um céu estrelado"
          width={900}
          height={1482}
          fetchPriority="high"
          className={cn(
            "absolute inset-0 -z-10 size-full object-cover object-[50%_0%] md:object-[100%_35%]",
            luz && !luz.aceso && "brightness-50 saturate-50",
          )}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: "easeOut" }}
        />
      </picture>
      <div className="mx-auto w-full max-w-[1360px] px-5 pb-10 max-md:bg-linear-to-t max-md:from-noite max-md:from-60% max-md:to-transparent max-md:pt-32 md:px-8 md:pb-14">
        <motion.h1
          {...entra(0)}
          className="text-[9.3vw] leading-[1.02] md:text-[clamp(2.75rem,6vw,5.75rem)] md:leading-[0.98] font-semibold tracking-[-0.035em]"
        >
          Diego Obara,
          <br />
          engenheiro de dados
        </motion.h1>
        <motion.p
          {...entra(0.12)}
          className="mt-6 max-w-[36ch] text-xl leading-snug text-pretty md:mt-8 md:text-2xl"
        >
          {CHAMADA}
        </motion.p>
        <motion.div {...entra(0.22)} className="mt-8 flex flex-wrap items-center gap-3">
          <Button
            asChild
            className="h-12 bg-luz px-6 text-base text-noite hover:bg-luz/90 active:scale-[0.98]"
          >
            <a className="text-noite no-underline" href="#/experiencia">
              Ver experiência
            </a>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-12 bg-white/15 px-6 text-base hover:bg-white/25 active:scale-[0.98] dark:hover:bg-white/25"
          >
            <a className="text-white no-underline hover:text-white" href="#/pergunte">
              Perguntar à IA
            </a>
          </Button>
        </motion.div>
        <p className="mt-8 min-h-6 text-base text-white" aria-live="polite">
          {luz && (
            <a className="text-white underline-offset-4" href="#/execucoes">
              {luz.texto}
            </a>
          )}
        </p>
      </div>
    </section>
  );
}

function Resultados() {
  const [principal, ...demais] = DESTAQUES.flatMap((d) => d.itens);
  return (
    <section
      className="mx-auto max-w-[1360px] px-5 pt-20 md:px-8 md:pt-32"
      aria-labelledby="resultados-titulo"
    >
      <Surge>
        <h2
          id="resultados-titulo"
          className="text-4xl leading-tight font-semibold tracking-tight md:text-6xl"
        >
          Resultados que dá para medir
        </h2>
      </Surge>
      <a
        href={`#/experiencia?caso=${principal.caso}`}
        className="group mt-12 grid items-center gap-10 rounded-xl bg-ground p-6 text-foreground no-underline transition-colors hover:bg-accent md:p-10 lg:grid-cols-2 lg:gap-16"
      >
        <div>
          <p className="text-6xl leading-none font-semibold tracking-tight md:text-8xl">{principal.numero}</p>
          <p className="mt-4 text-xl">{principal.unidade}</p>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed">{principal.ganho}</p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-base font-medium text-primary">
            Ver o caso
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
        <DesenhoDaMedida medida={principal.medida} />
      </a>
      <ul className="mt-6">
        {demais.map((d) => (
          <li key={d.caso}>
            <Surge>
              <a
                href={`#/experiencia?caso=${d.caso}`}
                className="group grid gap-x-16 gap-y-2 rounded-xl px-6 py-7 text-foreground no-underline transition-colors hover:bg-ground md:px-10 lg:grid-cols-2"
              >
                <span className="text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
                  {d.numero}
                  <span className="mt-1 block text-lg leading-snug font-normal tracking-normal">
                    {d.unidade}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-6 text-lg leading-relaxed">
                  <span className="max-w-[48ch]">{d.ganho}</span>
                  <ArrowRightIcon
                    className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </a>
            </Surge>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function VisaoGeral() {
  const painel = useApi<PainelEtapas>("/etapas");
  const execucao = useApi<ExecucaoDbt>("/qualidade/execucao");
  const resumo = useApi<Resumo>("/governanca/resumo");
  const largura = "mx-auto max-w-[1360px] px-5 md:px-8";
  const h2 = "text-4xl leading-tight font-semibold tracking-tight md:text-5xl";

  return (
    <>
      <Abertura painel={painel.dados} execucao={execucao.dados} />
      <Resultados />

      <section className="mt-20 bg-ground py-20 md:mt-32 md:py-28" aria-labelledby="pergunte-titulo">
        <div className={cn(largura, "grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16")}>
          <Surge>
            <h2 id="pergunte-titulo" className={h2}>
              Pergunte à IA
            </h2>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">
              Um assistente que eu construí responde sobre os meus projetos e sobre os dados do Farol, e
              mostra onde ver cada coisa no site.
            </p>
          </Surge>
          <Surge atraso={0.08} className="min-w-0">
            <Assistente sugestoes={SUGESTOES} />
          </Surge>
        </div>
      </section>

      <section className={cn(largura, "pt-20 md:pt-32")} aria-labelledby="rota-titulo">
        <Surge>
          <h2 id="rota-titulo" className={h2}>
            O pipeline, agora
          </h2>
          <p className="mt-5 max-w-[64ch] text-lg leading-relaxed">
            O Farol é meu projeto aberto: um <Termo id="pipeline">pipeline de dados</Termo> que busca juros,
            inflação e dólar no Banco Central todo dia, testa tudo e publica em gráficos.
          </p>
          {painel.dados && (
            <p className="mt-4 flex max-w-[64ch] flex-wrap items-center gap-x-3 gap-y-1 text-lg">
              {frase(painel.dados, execucao.dados)}
            </p>
          )}
        </Surge>
        {painel.erro ? (
          <Indisponivel erro={painel.erro} oQue="A situação do pipeline" />
        ) : (
          <div className="min-h-[260px]">{painel.dados && <Rota etapas={painel.dados.etapas} />}</div>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="lg">
            <a className="text-foreground no-underline" href="#/execucoes">
              Ver execuções
            </a>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <a className="text-foreground no-underline" href="#/qualidade">
              Ver testes de qualidade
            </a>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <a className="text-foreground no-underline" href="#/linhagem">
              Ver de onde vem cada dado
            </a>
          </Button>
        </div>
      </section>

      <section className={cn(largura, "pt-20 md:pt-32")} aria-labelledby="hoje-titulo">
        <Surge>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="hoje-titulo" className={h2}>
              A economia hoje
            </h2>
            <a className="text-base font-medium" href="#/indicadores">
              Ver os gráficos
            </a>
          </div>
          <Hoje />
        </Surge>
      </section>

      <section
        className={cn(largura, "grid gap-10 py-20 md:py-32 lg:grid-cols-[2fr_3fr] lg:gap-16")}
        aria-labelledby="pilha-titulo"
      >
        <Surge>
          <h2 id="pilha-titulo" className={h2}>
            Como foi construído
          </h2>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">
            Servidor próprio e o nível gratuito do BigQuery.
            {resumo.dados &&
              ` Hoje são ${resumo.dados.recursos} tabelas e fontes, ${resumo.dados.testes} testes de qualidade e ${formatarNumero(resumo.dados.pct_colunas_documentadas, 0)}% das colunas documentadas.`}
          </p>
          <a
            className="mt-5 inline-block text-base font-medium"
            href={REPOSITORIO}
            target="_blank"
            rel="noreferrer"
          >
            Ver o código no GitHub
          </a>
        </Surge>
        <Surge atraso={0.08}>
          <dl>
            {PILHA.map((p) => (
              <div
                key={p.nome}
                className="grid gap-x-6 rounded-lg px-5 py-3.5 text-lg odd:bg-ground sm:grid-cols-2"
              >
                <dt className="font-semibold">{p.nome}</dt>
                <dd>{p.papel}</dd>
              </div>
            ))}
          </dl>
        </Surge>
      </section>
    </>
  );
}
