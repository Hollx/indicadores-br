import { AUTOR, CASOS, DESTAQUES } from "./conteudo/autor";
import type { Rota } from "./rota";

export const SITE = "https://diegoobara.com.br";

const TITULOS = new Map(DESTAQUES.flatMap((d) => d.itens).map((i) => [i.caso, i.titulo]));

/** Título e descrição de cada tela, usados na aba, nos buscadores e na prévia de links. */
const TELAS: Record<string, { titulo: string; descricao: string }> = {
  projetos: {
    titulo: "Projetos",
    descricao:
      "Projetos de engenharia de dados: custo no BigQuery, migração validada, automação de ingestão e IA em produção.",
  },
  trajetoria: {
    titulo: "Trajetória e formação",
    descricao: "Experiência, formação e ferramentas de Diego Obara, Engenheiro de Dados.",
  },
  pergunte: {
    titulo: "Pergunte à IA",
    descricao: "Um assistente que responde sobre a experiência do Diego e os dados do Farol.",
  },
  indicadores: { titulo: "Indicadores", descricao: "Selic, IPCA, IGP-M e dólar, com as previsões do Focus." },
  execucoes: { titulo: "Execuções", descricao: "Quando o pipeline do Farol rodou e quanto levou." },
  qualidade: { titulo: "Qualidade", descricao: "Os testes de dados do Farol, tabela por tabela." },
  catalogo: { titulo: "Catálogo", descricao: "O que há em cada tabela e coluna do Farol." },
  linhagem: { titulo: "Linhagem", descricao: "O caminho do dado no Farol, da API ao gráfico." },
};

const FAROL = {
  titulo: "Farol, meu pipeline aberto",
  descricao:
    "Pipeline de dados público, rodando todo dia com Airflow, dbt, BigQuery e Terraform: gráficos, testes e linhagem.",
};

export type Metadados = { titulo: string; descricao: string; caminho: string };

export function metadadosDe({ caminho, caso }: Rota): Metadados {
  const comNome = (m: { titulo: string; descricao: string }, endereco: string) => ({
    titulo: `${m.titulo} · ${AUTOR.nome}`,
    descricao: m.descricao,
    caminho: endereco,
  });
  if (caminho === "projetos" && caso === "farol") return comNome(FAROL, "/projetos/farol");
  const projeto = caminho === "projetos" ? CASOS.find((c) => c.id === caso) : undefined;
  if (projeto) {
    return comNome(
      { titulo: TITULOS.get(projeto.id) ?? projeto.titulo, descricao: projeto.decisao },
      `/projetos/${projeto.id}`,
    );
  }
  if (Object.hasOwn(TELAS, caminho)) return comNome(TELAS[caminho], `/${caminho}`);
  return {
    titulo: `${AUTOR.nome} · ${AUTOR.cargo}`,
    descricao:
      "Diego Obara, Engenheiro de Dados. Portfólio com um pipeline de dados público rodando todo dia: Airflow, dbt, BigQuery, PySpark e Terraform, com monitoramento, qualidade e linhagem.",
    caminho: "/",
  };
}

/** Todas as páginas do site. As que só mostram dados da API não têm texto para gerar no build. */
export const PAGINAS_DO_SITE: { endereco: string; comTexto: boolean }[] = [
  "/",
  "/projetos",
  "/projetos/farol",
  ...CASOS.map((c) => `/projetos/${c.id}`),
  "/trajetoria",
  "/pergunte",
]
  .map((endereco) => ({ endereco, comTexto: true }))
  .concat(
    ["/indicadores", "/execucoes", "/qualidade", "/catalogo", "/linhagem"].map((endereco) => ({
      endereco,
      comTexto: false,
    })),
  );
