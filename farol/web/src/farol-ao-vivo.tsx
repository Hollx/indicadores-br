import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useApi } from "./api";
import { Cartao, Cartoes, Indisponivel, Status, quando } from "./componentes";
import { REPOSITORIO } from "./conteudo/autor";
import { Termo } from "./glossario";
import { data, formatarNumero, rotuloMes } from "./graficos/escalas";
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

const TELAS = [
  { href: "#/indicadores", titulo: "Gráficos" },
  { href: "#/execucoes", titulo: "Execuções" },
  { href: "#/qualidade", titulo: "Testes de qualidade" },
  { href: "#/catalogo", titulo: "Catálogo" },
  { href: "#/linhagem", titulo: "Linhagem" },
];

/** O Farol como projeto em destaque: o estado do pipeline agora, os números de hoje e como foi feito. */
export function FarolAoVivo() {
  const painel = useApi<PainelEtapas>("/etapas");
  const execucao = useApi<ExecucaoDbt>("/qualidade/execucao");
  const resumo = useApi<Resumo>("/governanca/resumo");
  const luz = sinal(painel.dados, execucao.dados);
  const h3 = "text-2xl font-semibold tracking-tight";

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
        <h2 className="text-3xl leading-[1.05] font-semibold tracking-tight @xl:max-w-[11ch] @xl:text-5xl">
          Farol, meu pipeline aberto
        </h2>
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

      <nav aria-label="Telas do Farol" className="mt-5 flex flex-wrap gap-2">
        {TELAS.map((t) => (
          <Button key={t.href} asChild variant="secondary" size="lg" className="px-4">
            <a className="text-foreground no-underline" href={t.href}>
              {t.titulo}
            </a>
          </Button>
        ))}
        <Button asChild size="lg" className="px-4">
          <a
            className="text-primary-foreground no-underline"
            href={REPOSITORIO}
            target="_blank"
            rel="noreferrer"
          >
            Ver o código
          </a>
        </Button>
      </nav>

      <section className="mt-12" aria-labelledby="rota-titulo">
        <h3 id="rota-titulo" className={h3}>
          O pipeline, agora
        </h3>
        {painel.erro ? (
          <Indisponivel erro={painel.erro} oQue="A situação do pipeline" />
        ) : (
          <div className="min-h-[420px]">{painel.dados && <Rota etapas={painel.dados.etapas} />}</div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="hoje-titulo">
        <h3 id="hoje-titulo" className={h3}>
          A economia hoje
        </h3>
        <Hoje />
      </section>

      <section className="mt-12" aria-labelledby="pilha-titulo">
        <h3 id="pilha-titulo" className={h3}>
          Como foi construído
        </h3>
        <p className="mt-3 max-w-[64ch] text-base leading-relaxed">
          Servidor próprio e o nível gratuito do BigQuery.
          {resumo.dados &&
            ` Hoje são ${resumo.dados.recursos} tabelas e fontes, ${resumo.dados.testes} testes de qualidade e ${formatarNumero(resumo.dados.pct_colunas_documentadas, 0)}% das colunas documentadas.`}
        </p>
        <dl className="mt-5">
          {PILHA.map((p) => (
            <div
              key={p.nome}
              className="grid gap-x-6 rounded-lg px-4 py-3 text-base odd:bg-ground sm:grid-cols-2"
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
