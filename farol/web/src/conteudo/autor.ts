/**
 * Conteúdo do portfólio. Cada fato aqui vem do CV do autor (ou foi confirmado por ele);
 * nada da empresa é publicado além do que o CV já diz: sem nomes de clientes, sistemas internos
 * ou números de negócio.
 */

export const AUTOR = {
  nome: "Diego Obara",
  cargo: "Engenheiro de Dados",
  frase:
    "Construo e mantenho pipelines ETL/ELT no Google Cloud com Python, SQL e Apache NiFi, integrando MySQL, SQL Server e APIs a um Data Warehouse em arquitetura Medallion no BigQuery, com particionamento, clustering e processamento batch e streaming (Dataflow e Pub/Sub). Cuido de governança com OpenMetadata e de camadas analíticas em Looker e Tableau. Aqui no Farol, o mesmo trabalho roda com Airflow, dbt, PySpark, Terraform e CI/CD.",
  linkedin: "https://www.linkedin.com/in/diego-obara-8988181a6",
  github: "https://github.com/Hollx",
};

/** Uma frase, para a abertura do site. */
export const CHAMADA =
  "Construo pipelines no Google Cloud que custam menos e provam que o número está certo.";

export const REPOSITORIO = "https://github.com/Hollx/indicadores-br";

export type Caso = {
  id: string;
  titulo: string;
  problema: string;
  feito: string[];
  resultado: string;
  ferramentas: string[];
  /** Onde algo parecido pode ser visto funcionando no Farol. */
  noFarol?: { href: string; texto: string };
  /** Época do caso, quando não é o cargo atual. */
  fase?: string;
};

/** Tipo de ganho que um resultado mostra; vira um selo ao lado do item. */
export type Ganho = "custo" | "velocidade" | "qualidade" | "escala";

export type ItemResultado = {
  texto: string;
  /** Caso em detalhe que comprova o item. */
  caso?: string;
  ganho?: Ganho;
};

export type Cargo = {
  cargo: string;
  periodo: string;
  itens: ItemResultado[];
  ferramentas?: string;
};

export const CARGOS: Cargo[] = [
  {
    cargo: "Engenheiro de Dados",
    periodo: "jan/2025 – hoje",
    itens: [
      {
        ganho: "custo",
        texto:
          "Reduzi o custo de uma view de relatório de 79,86 GB para 0,207 GB por consulta, materializando a regra numa tabela gold com carga diária.",
        caso: "materializacao",
      },
      {
        ganho: "custo",
        texto:
          "Modelei camadas silver sobre CDC com cerca de 100 milhões de linhas, particionadas e clusterizadas: ~1,4 TB lidos por mês, contra 60 a 90 TB da alternativa em view.",
        caso: "cdc-silver",
      },
      {
        ganho: "custo",
        texto:
          "Unifiquei o relatório de duas marcas numa base só e cortei a leitura de 76,35 para 29,17 GiB por execução, com o mesmo resultado.",
        caso: "relatorio-unificado",
      },
      {
        ganho: "velocidade",
        texto:
          "Levei um painel de status de carga diária para carga a cada 10 minutos, com prazo por etapa em dias úteis, dentro da plataforma do cliente.",
        caso: "painel-status",
      },
      {
        ganho: "qualidade",
        texto:
          "Migrei relatórios legados de SQL Server e Tableau para BigQuery e Looker Studio com reconciliação linha a linha: 0 processo faltando e 99,97% das linhas idênticas.",
        caso: "migracao",
      },
      {
        ganho: "qualidade",
        texto:
          "Acabei com a perda silenciosa de aprovações na ingestão de um DAM multi-cliente: 146.536 arquivos iguais à origem e aprovações novas visíveis em até uma hora.",
        caso: "dam",
      },
      {
        ganho: "qualidade",
        texto: "Recuperei 1.546 de 1.547 processos que sumiam de um relatório por causa de um JOIN quebrado.",
        caso: "join",
      },
      {
        ganho: "qualidade",
        texto:
          "Corrigi a perda de acentuação na ingestão pelo NiFi sem deixar o relatório sem dados: diferenças com o legado caíram de 319 para 39.",
        caso: "acentos",
      },
      {
        ganho: "velocidade",
        texto:
          "Coloquei em produção um assistente que responde perguntas sobre os dados em português: 6 domínios, 86 de 87 consultas corretas na suíte de avaliação.",
        caso: "assistente",
      },
      {
        ganho: "escala",
        texto:
          "Automatizei a ingestão de clientes novos no Apache NiFi a partir de YAML, com cargas conferidas contra a origem (935.345 linhas).",
        caso: "onboarding",
      },
      {
        ganho: "escala",
        texto: "Criei 247 papéis e 22.991 vínculos de acesso de uma vez, com prova antes da carga.",
        caso: "permissoes",
      },
      {
        ganho: "velocidade",
        texto:
          "Montei CI/CD para views do BigQuery no GitLab CI, com dry-run, checagem de schema e rollback automático, em menos de 1 minuto por job.",
        caso: "ci-views",
      },
      {
        texto:
          "Governança e catálogo de dados com OpenMetadata; camadas analíticas em Looker/LookML e Tableau.",
      },
    ],
    ferramentas:
      "Python · SQL · Apache NiFi · BigQuery · Datastream (CDC) · MySQL · SQL Server · PostgreSQL · Dataflow · Pub/Sub · Cloud Functions · OpenMetadata · Looker · GitLab CI · Docker",
  },
  {
    cargo: "Analista de Service Desk",
    periodo: "2022 – dez/2024",
    itens: [
      {
        ganho: "velocidade",
        texto:
          "Pipeline diário de inventário, da API do GLPI ao painel no Looker Studio, que acabou com a extração manual.",
        caso: "glpi",
      },
      {
        texto: "Automação de processos internos e suporte às áreas pelo Jira Service Management.",
      },
    ],
  },
];

export const FORMACAO = [
  "Tecnólogo em Banco de Dados, Universidade Cruzeiro do Sul (2020 – 2024)",
  "Técnico em Hardware e Redes, Data Byte (2015)",
];

export const CASOS: Caso[] = [
  {
    id: "materializacao",
    titulo: "Uma view de 80 GB por consulta virou uma tabela de 0,2 GB",
    problema:
      "A view nova de um relatório lia direto as tabelas brutas de CDC do sistema de processos. Cada consulta custava cerca de 80 GB, umas 380 vezes a versão legada, e o painel de BI faria várias consultas por página aberta.",
    feito: [
      "Medi quantos bytes cada tabela de origem custava por consulta antes de mudar o desenho.",
      "Levei a regra para uma tabela gold com carga diária por scheduled query e deixei a view como um SELECT * sobre ela.",
      "Comparei o custo estimado no dry-run com o cobrado de verdade: a carga estimada em 77,8 GB era cobrada entre 1,9 e 3,0 GB, em 4,5 a 7 segundos.",
    ],
    resultado:
      "A consulta na view caiu de 79,86 GB para 0,207 GB, o mesmo tamanho da legada, e o cache voltou a funcionar. A qualidade ficou intacta: 0 processo faltando e 99,97% das linhas idênticas ao legado.",
    ferramentas: ["BigQuery", "Scheduled queries", "INFORMATION_SCHEMA", "Looker Studio", "SQL"],
    noFarol: { href: "#/qualidade", texto: "Custo e frescor acompanhados, como no Farol" },
  },
  {
    id: "cdc-silver",
    titulo: "Camada silver sobre CDC com 100 milhões de linhas, escolhida pelo custo medido",
    problema:
      "As fontes de variáveis de um sistema de processos somavam cerca de 100 milhões de linhas e 40 GB, vindas de CDC e clusterizadas só pelo id. Toda leitura varria as tabelas inteiras.",
    feito: [
      "Três tabelas silver particionadas por data e clusterizadas pelo id do processo, com chaves declaradas.",
      "Uma lista de exclusão tirou o ruído técnico do motor de processos: cerca de 40% das linhas, que nenhum relatório usa.",
      "Recarga diária por scheduled query e auditoria de 30 dias de leituras das fontes.",
    ],
    resultado:
      "Primeira carga de 46,3 GB, igual ao dry-run, e ~1,4 TB lidos por mês (~US$ 9 sob demanda), contra 60 a 90 TB por mês de uma view lida a cada 20 minutos. Contagens conferidas com a origem: 161.609 processos, 8.908.812 atividades e 65.821.501 variáveis.",
    ferramentas: ["BigQuery", "Datastream (CDC)", "Particionamento", "Clustering", "SQL"],
    noFarol: { href: "#/linhagem", texto: "Camadas bronze, silver e gold, como no Farol" },
  },
  {
    id: "relatorio-unificado",
    titulo: "Um relatório para duas marcas, lendo 2,6 vezes menos",
    problema:
      "Duas marcas precisavam do mesmo relatório de atividades, e a primeira versão da carga lia direto tabelas brutas sem partição: 76,35 GiB por execução.",
    feito: [
      "Troquei a fonte por uma tabela silver particionada por data e clusterizada pelo id do processo.",
      "A silver tinha uma coluna de horário com defeito. Em vez de voltar ao dado bruto, cruzei pela instância da atividade, uma chave que o defeito não alcança.",
      "As duas marcas dividem uma base gold. A visão com os campos extras de uma delas lê 4,09 GB, sem repetir a varredura de 42,85 GB da base.",
    ],
    resultado:
      "A leitura caiu de 76,35 para 29,17 GiB por execução, com o mesmo resultado nas duas versões, e a carga roda em 18 segundos.",
    ferramentas: ["BigQuery", "Scheduled queries", "Particionamento", "Clustering", "SQL"],
    noFarol: { href: "#/linhagem", texto: "Camadas bronze, silver e gold, como no Farol" },
  },
  {
    id: "painel-status",
    titulo: "Painel de status que saiu de uma vez por dia para cada 10 minutos",
    problema:
      "O acompanhamento de projetos de um cliente dependia de uma carga por dia, então o painel mostrava a situação da véspera.",
    feito: [
      "Painel de etapas com prazo em dias úteis para cada uma, do projeto até a atividade, aberto dentro da plataforma do cliente.",
      "Componente genérico: etapas, prazos e rótulos são configuração, para servir a outros clientes sem mudar o código.",
      "Carga a cada 10 minutos, com cerca de 2,65 GB e 30 segundos por vez. No primeiro dia ela bateu na cota de partições do BigQuery; tirei a partição e mantive o cluster.",
    ],
    resultado:
      "O painel passou a mostrar os dados com no máximo cerca de 15 minutos de atraso. Depois do ajuste, 98 de 98 cargas seguidas deram certo.",
    ferramentas: ["BigQuery", "Scheduled queries", "React", "Python", "SQL"],
    noFarol: { href: "#/execucoes", texto: "Execuções acompanhadas de perto, como no Farol" },
  },
  {
    id: "migracao",
    titulo: "Migração de relatórios legados para o BigQuery, provando que nada mudou",
    problema:
      "Relatórios de clientes enterprise viviam em procedures de SQL Server e MySQL e no Tableau, e precisavam ir para o BigQuery e o Looker Studio sem mudar nenhum resultado.",
    feito: [
      "Reescrevi as procedures como views e tabelas nas camadas silver e gold do BigQuery.",
      "Criei uma metodologia de validação: diff por chave antes do diff por linha, EXCEPT DISTINCT nos dois sentidos, e a regra de que total agregado bater não prova fidelidade.",
      "Numa das migrações, a query refatorada provou igualdade total (794.879 × 794.879 linhas) com 16% menos tempo de slot numa amostra, e a comparação mostrou que era a réplica do legado que tinha perdido linhas.",
      "Escolhi tabela ou view pelo custo medido: uma view consultada pelo painel custaria 210 a 350 GB por abertura, contra 13,7 a 17,6 GB por dia da tabela.",
    ],
    resultado:
      "0 processo faltando e 99,97% das linhas idênticas ao legado. Em relatórios menores, 0 diferença (1.084 × 1.084 e 335 × 335 linhas). Numa correção de regra, a concordância com o legado subiu de 99,70% para 99,963%, já em produção.",
    ferramentas: ["SQL Server", "MySQL", "BigQuery", "SQL", "Looker Studio", "Arquitetura Medallion"],
    noFarol: { href: "#/qualidade", texto: "Validação automática de dados, como nos testes do Farol" },
  },
  {
    id: "dam",
    titulo: "Fim da perda silenciosa de dados na ingestão de um DAM multi-cliente",
    problema:
      "A carga incremental de um sistema de gestão de arquivos (DAM) perdia aprovações: o campo de data usado no filtro não mudava quando um arquivo era aprovado.",
    feito: [
      "Auditei 29 clientes comparando origem e destino por contagem e por assinatura MD5 dos identificadores, em cerca de 15 minutos e menos de 0,1 GB lido por cliente.",
      "Medi o custo de ler direto do banco de origem (PostgreSQL) com EXPLAIN ANALYZE: 1,84 s na carga completa e 0,15 s na incremental de 3 horas.",
      "Troquei a leitura pelo índice de busca por carga completa e incremental direto do banco, com MERGE em lote no BigQuery, e levei o desenho ao maior cliente.",
    ],
    resultado:
      "146.536 arquivos iguais à origem, sem nenhum faltando. No maior cliente, 792.508 linhas carregadas sem falha e, quatro dias depois, só 1 arquivo divergindo em 35 colunas. Aprovações novas passaram a aparecer em até uma hora.",
    ferramentas: ["PostgreSQL", "Apache NiFi", "BigQuery", "SQL"],
    noFarol: { href: "#/qualidade", texto: "Frescor e conferência de dados, como no Farol" },
  },
  {
    id: "join",
    titulo: "Relatório que mostrava 3% dos processos, corrigido com uma linha",
    problema:
      "Um relatório mostrava 57 processos quando a origem tinha mais de 1.400. Ninguém sabia desde quando: pelo menos desde 2024.",
    feito: [
      "Montei o funil da origem até o relatório, etapa por etapa, para achar onde as linhas sumiam.",
      "Achei a causa: um INNER JOIN pelo nome de uma atividade que tinha sido renomeada derrubava a instância principal.",
      "Corrigi com uma regra de normalização a mais, depois de um backup exato da definição em produção.",
    ],
    resultado:
      "Dos 1.547 processos da origem, só 51 sobreviviam ao JOIN. Depois da correção, 1.546 de 1.547 voltaram.",
    ferramentas: ["BigQuery", "SQL"],
  },
  {
    id: "acentos",
    titulo: "Acentos perdidos na ingestão, corrigidos sem tirar o relatório do ar",
    problema:
      "Um passo de conversão na ingestão pelo NiFi guardava só caracteres ASCII: todo texto com acento perdia letras.",
    feito: [
      "Testei a correção em modo só leitura antes de aplicar: 63 registros mudavam, todos só pela volta do acento.",
      "Corrigi os dois processadores pela REST API do NiFi, com backup antes.",
      "Recarreguei tudo numa tabela lateral e troquei só o texto com MERGE, para os relatórios não ficarem cerca de 3 horas sem dado.",
    ],
    resultado:
      "936.159 linhas recarregadas em 2h34 e 22.940 corrigidas. As diferenças com o legado caíram de 319 para 39, todas explicadas, e o relatório foi aprovado e liberado.",
    ferramentas: ["Apache NiFi", "Groovy", "REST API", "BigQuery", "SQL"],
  },
  {
    id: "assistente",
    titulo: "Assistente de dados em linguagem natural, em produção",
    problema:
      "Responder em português a perguntas sobre os dados da empresa, consultando o Data Warehouse, sem que o modelo de IA invente números.",
    feito: [
      "Assistente text-to-SQL em FastAPI e Docker com provedor de LLM trocável, hoje com 6 domínios de dados em produção.",
      "Princípio do desenho: o LLM nunca é a fonte de um dado. Validação, permissões e números saem do código.",
      "Validador que aceita só SELECT em tabelas autorizadas, com teto de bytes por domínio: uma pergunta típica é cobrada entre 0,02 e 1,01 GB.",
      "Filtro obrigatório na coluna clusterizada das tabelas grandes: uma consulta estimada em 28,4 GB foi cobrada em 0,296 GB.",
      "Suíte de avaliação com 87 casos de SQL e 36 de roteamento entre domínios, rodando em segundos.",
    ],
    resultado:
      "86 de 87 casos de SQL e 36 de 36 de roteamento corretos. Bugs encontrados pela suíte levaram o acerto de 88% para 98%, e o prompt ficou 14% mais barato por rodada.",
    ferramentas: ["LLM", "FastAPI", "Docker", "BigQuery", "Python"],
  },
  {
    id: "onboarding",
    titulo: "Ingestão de um cliente novo configurada em YAML, sem montar fluxos à mão",
    problema:
      "Cada cliente tem o seu sistema de processos (BPM) sobre MySQL, e as extrações desse banco para o BigQuery precisavam ser replicadas cliente a cliente.",
    feito: [
      "Script em Python que clona a topologia de ingestão de um cliente de referência pela REST API do Apache NiFi, a partir de um YAML por cliente, com simulação (dry-run) por padrão.",
      "Sobe carga completa, carga incremental e reconciliação de registros apagados.",
    ],
    resultado:
      "Cargas conferidas contra a origem: 87.424 linhas sem duplicata num cliente e 935.345 linhas para 935.345 identificadores em outro.",
    ferramentas: ["Apache NiFi", "Python", "REST API", "YAML", "MySQL", "BigQuery"],
  },
  {
    id: "permissoes",
    titulo: "Permissões em massa num sistema de processos, com prova antes da carga",
    problema:
      "Criar papéis e vínculos de acesso para um cliente inteiro direto no banco operacional, sem errar.",
    feito: [
      "Mapeei o modelo de papéis e grupos e escrevi um gerador de SQL.",
      "Testei em um modelo antes da carga completa: a prova bateu exatamente com o previsto (196 vínculos).",
      "Medi antes de carregar: 73% dos vínculos seriam de usuários desativados, e eles ficaram de fora.",
      "Uma trava de verificação desfez a primeira tentativa ao detectar acesso cruzado em 2 papéis.",
    ],
    resultado: "247 papéis e 22.991 vínculos criados de uma vez para 351 usuários, com verificação.",
    ferramentas: ["SQL", "Python"],
  },
  {
    id: "ci-views",
    titulo: "CI/CD para views no BigQuery",
    problema:
      "Publicar mudanças em views do BigQuery sem quebrar o schema nem aumentar o custo das consultas.",
    feito: [
      "Pipeline no GitLab CI com Workload Identity Federation, sem chave de serviço guardada.",
      "Três travas: só SELECT, dry-run obrigatório e nenhuma coluna pode sumir ou mudar de tipo.",
      "Backup de cada definição por 90 dias, restauração automática se a conferência falha e publicação na ordem bronze, silver e gold.",
    ],
    resultado:
      "Nos testes, a pipeline validou e publicou views de verdade, incluindo a de uma migração real, com as travas e o rollback funcionando e menos de 1 minuto por job.",
    ferramentas: ["GitLab CI", "BigQuery", "Workload Identity Federation"],
    noFarol: {
      href: "https://github.com/Hollx/indicadores-br/actions",
      texto: "O próprio Farol tem CI/CD: testes e deploy automático a cada mudança",
    },
  },
  {
    id: "glpi",
    fase: "Service Desk, onde comecei com dados",
    titulo: "Inventário de computadores da API do GLPI ao painel, todo dia",
    problema:
      "Os dados de inventário dos computadores ficavam no GLPI e precisavam chegar consolidados a uma planilha para os relatórios gerenciais.",
    feito: [
      "Script em Google Apps Script que se autentica na API REST do GLPI e reaproveita a sessão por até 23 horas.",
      "Busca todos os computadores em páginas e, para cada um, consulta em paralelo processador, memória, armazenamento e observações.",
      "Traduz os códigos de tipo, status, grupo e localização em nomes, com cache de 6 horas para não repetir consultas.",
      "Tenta de novo sozinho quando o servidor falha e diminui o tamanho da página quando a resposta vem grande demais.",
      "Grava o resultado de uma vez numa planilha do Google Sheets com 13 colunas, numa execução agendada todos os dias, que alimenta um painel no Looker Studio.",
    ],
    resultado:
      "Um pipeline de ponta a ponta, da API ao painel: o inventário chegava atualizado todo dia no Looker Studio, sem extração manual.",
    ferramentas: ["Google Apps Script", "JavaScript", "API REST", "GLPI", "Google Sheets", "Looker Studio"],
  },
];

/** Como o número do destaque é desenhado. */
export type Medida =
  | { tipo: "barras"; de: number; para: number; rotuloDe: string; rotuloPara: string }
  | { tipo: "acertos"; certos: number; total: number; legenda: string }
  | { tipo: "etapas"; etapas: string[]; legenda: string };

export type Destaque = {
  /** id do caso em CASOS. */
  caso: string;
  /** Título curto para o destaque. */
  titulo: string;
  numero: string;
  unidade: string;
  /** O ganho em uma frase, para a página inicial. */
  ganho: string;
  medida: Medida;
};

/** Os casos em primeiro plano; o resto aparece em "Outros projetos". Os números vêm de CASOS. */
export const DESTAQUES: { capitulo: string; intro: string; itens: Destaque[] }[] = [
  {
    capitulo: "Custo reduzido",
    intro: "Medido em bytes lidos, com o resultado conferido contra a origem ou o legado.",
    itens: [
      {
        caso: "materializacao",
        titulo: "Relatório que lê 380 vezes menos",
        numero: "0,2 GB",
        unidade: "por consulta, contra 79,9 GB antes",
        ganho: "Cerca de 380 vezes menos leitura, com 99,97% das linhas idênticas ao relatório legado.",
        medida: {
          tipo: "barras",
          de: 79.86,
          para: 0.207,
          rotuloDe: "Antes: 79,86 GB",
          rotuloPara: "Depois: 0,207 GB",
        },
      },
      {
        caso: "cdc-silver",
        titulo: "Camada silver de CDC pelo menor custo",
        numero: "1,4 TB",
        unidade: "por mês, contra 60 TB ou mais da alternativa",
        ganho: "100 milhões de linhas de CDC organizadas pelo desenho mais barato, não pelo mais óbvio.",
        medida: {
          tipo: "barras",
          de: 60,
          para: 1.4,
          rotuloDe: "Como view: 60 a 90 TB por mês",
          rotuloPara: "Como tabela silver: 1,4 TB por mês",
        },
      },
      {
        caso: "relatorio-unificado",
        titulo: "Um relatório para duas marcas",
        numero: "29 GiB",
        unidade: "por execução, contra 76 GiB antes",
        ganho: "A mesma informação lida de uma camada organizada, em vez das tabelas brutas.",
        medida: {
          tipo: "barras",
          de: 76.35,
          para: 29.17,
          rotuloDe: "Antes: 76,35 GiB",
          rotuloPara: "Depois: 29,17 GiB",
        },
      },
    ],
  },
  {
    capitulo: "Ideias que viraram ferramenta",
    intro: "Tecnologia nova onde ela resolvia um problema do dia a dia.",
    itens: [
      {
        caso: "assistente",
        titulo: "Perguntas em português viram SQL",
        numero: "86 de 87",
        unidade: "consultas corretas na avaliação",
        ganho: "Perguntas em português viram SQL validado, e o número sai do banco, nunca da IA.",
        medida: {
          tipo: "acertos",
          certos: 86,
          total: 87,
          legenda: "Cada marca é um caso da suíte de avaliação",
        },
      },
      {
        caso: "painel-status",
        titulo: "Painel de status quase ao vivo",
        numero: "10 min",
        unidade: "entre uma carga e outra, contra uma vez por dia",
        ganho: "O cliente vê a situação de cada etapa, com prazo em dias úteis, sem sair da plataforma dele.",
        medida: {
          tipo: "acertos",
          certos: 98,
          total: 98,
          legenda: "Cada marca é uma carga seguida que deu certo depois do ajuste",
        },
      },
      {
        caso: "onboarding",
        titulo: "Cliente novo por um arquivo YAML",
        numero: "935.345",
        unidade: "linhas carregadas e conferidas com a origem",
        ganho: "Um cliente novo entra por um arquivo YAML, sem montar fluxos à mão.",
        medida: {
          tipo: "etapas",
          etapas: ["YAML do cliente", "Simulação", "Fluxos criados", "Carga conferida"],
          legenda: "O caminho de um cliente novo",
        },
      },
      {
        caso: "ci-views",
        titulo: "Views publicadas com três travas",
        numero: "Menos de 1 min",
        unidade: "por job para validar e publicar",
        ganho: "Nenhuma view vai para produção sem passar por três travas, e o erro volta atrás sozinho.",
        medida: {
          tipo: "etapas",
          etapas: ["Só SELECT", "Dry-run", "Schema igual", "Publicação"],
          legenda: "O caminho de uma mudança",
        },
      },
    ],
  },
];

/** Número curto dos casos que não estão em DESTAQUES. */
export const NUMEROS_OUTROS: Record<string, { numero: string; unidade: string }> = {
  migracao: { numero: "99,97%", unidade: "das linhas idênticas ao legado" },
  dam: { numero: "146.536", unidade: "arquivos iguais à origem, nenhum faltando" },
  join: { numero: "1.546 de 1.547", unidade: "processos de volta ao relatório" },
  acentos: { numero: "22.940", unidade: "textos corrigidos sem tirar o relatório do ar" },
  permissoes: { numero: "22.991", unidade: "vínculos de acesso criados com prova antes" },
  glpi: { numero: "Todo dia", unidade: "inventário no painel, sem extração manual" },
};

/** O que as vagas mais pedem. "farol" é o projeto aberto deste site. */
export const FILTROS: { chave: string; titulo: string; casos: string[] }[] = [
  {
    chave: "cloud",
    titulo: "Cloud e BigQuery",
    casos: [
      "farol",
      "materializacao",
      "cdc-silver",
      "relatorio-unificado",
      "painel-status",
      "ci-views",
      "migracao",
    ],
  },
  {
    chave: "etl",
    titulo: "ETL e ELT",
    casos: ["farol", "cdc-silver", "relatorio-unificado", "onboarding", "migracao", "dam", "acentos", "glpi"],
  },
  { chave: "dbt-terraform", titulo: "dbt, Terraform e CI/CD", casos: ["farol", "ci-views"] },
  {
    chave: "automacao",
    titulo: "Automação",
    casos: ["farol", "onboarding", "ci-views", "permissoes", "glpi"],
  },
  { chave: "ia", titulo: "IA em produção", casos: ["farol", "assistente"] },
];
