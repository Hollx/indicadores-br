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
  email: "contato@diegoobara.com.br",
};

/** Uma frase, para a abertura do site. */
export const CHAMADA = "Construo pipelines em cloud que custam menos e provam que o número está certo.";

export const REPOSITORIO = "https://github.com/Hollx/indicadores-br";

export type Caso = {
  id: string;
  titulo: string;
  /** A decisão por trás do trabalho, em primeira pessoa: abre a página do projeto. */
  decisao: string;
  problema: string;
  feito: string[];
  resultado: string;
  ferramentas: string[];
  /** Onde algo parecido pode ser visto funcionando no Farol. */
  noFarol?: { href: string; texto: string };
  /** Época do caso, quando não é o cargo atual. */
  fase?: string;
};

export type ItemResultado = {
  /** O que o item mostra que o autor sabe fazer. */
  habilidade: string;
  texto: string;
  /** Caso em detalhe que comprova o item. */
  caso?: string;
};

export type Cargo = {
  cargo: string;
  periodo: string;
  /** Responsabilidade e escala, antes dos itens. */
  resumo: string;
  itens: ItemResultado[];
  ferramentas?: string;
};

export const CARGOS: Cargo[] = [
  {
    cargo: "Engenheiro de Dados",
    periodo: "jan/2025 – hoje",
    resumo:
      "Cuido do caminho inteiro do dado: ingestão a partir de MySQL, SQL Server, PostgreSQL e APIs, modelagem no BigQuery, validação e entrega em painéis. São dados de vários clientes enterprise, com fontes de até 100 milhões de linhas.",
    itens: [
      {
        habilidade: "Modelagem e custo",
        texto:
          "Escolho o desenho pelo custo medido. Uma view de relatório caiu de 79,86 GB para 0,207 GB por consulta depois que levei a regra para uma tabela gold.",
        caso: "materializacao",
      },
      {
        habilidade: "Migração e qualidade",
        texto:
          "Criei o método de validação usado para levar relatórios de SQL Server, MySQL e Tableau para o BigQuery: 0 processo faltando e 99,97% das linhas idênticas ao legado.",
        caso: "migracao",
      },
      {
        habilidade: "Investigação de falhas",
        texto:
          "Encontro perda de dados que não gera erro. Auditei 29 clientes de um DAM e redesenhei a carga: aprovações novas passaram a aparecer em até uma hora.",
        caso: "dam",
      },
      {
        habilidade: "Automação",
        texto:
          "Transformo trabalho repetido em configuração. A ingestão de um cliente novo no Apache NiFi sai de um arquivo YAML, sem montar fluxos à mão.",
        caso: "onboarding",
      },
      {
        habilidade: "IA em produção",
        texto:
          "Coloquei no ar um assistente que responde em português sobre 6 domínios de dados, com validação em código e 86 de 87 consultas corretas na avaliação.",
        caso: "assistente",
      },
      {
        habilidade: "Governança",
        texto: "Catálogo de dados com OpenMetadata e camadas analíticas em Looker/LookML e Tableau.",
      },
    ],
    ferramentas:
      "Python · SQL · Apache NiFi · BigQuery · Datastream (CDC) · MySQL · SQL Server · PostgreSQL · Dataflow · Pub/Sub · Cloud Functions · OpenMetadata · Looker · GitLab CI · Docker",
  },
  {
    cargo: "Analista de Service Desk",
    periodo: "2022 – dez/2024",
    resumo: "Suporte às áreas pelo Jira Service Management. Foi onde comecei a trabalhar com dados.",
    itens: [
      {
        habilidade: "Primeiro pipeline",
        texto:
          "Levei o inventário de computadores da API do GLPI ao painel no Looker Studio, todo dia, e acabei com a extração manual.",
        caso: "glpi",
      },
      { habilidade: "Automação", texto: "Automatizei processos internos." },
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
    decisao:
      "Medi o custo de cada tabela de origem antes de mudar qualquer coisa. O painel faria várias consultas por página, então calcular a regra uma vez por dia saía muito mais barato do que a cada leitura.",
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
    noFarol: { href: "/qualidade", texto: "Custo e frescor acompanhados, como no Farol" },
  },
  {
    id: "cdc-silver",
    titulo: "Camada silver sobre CDC com 100 milhões de linhas, escolhida pelo custo medido",
    decisao:
      "Comparei o custo mensal dos dois desenhos possíveis, view e tabela, e fiquei com a tabela particionada. Também tirei da carga os 40% de linhas que nenhum relatório usa.",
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
    noFarol: { href: "/linhagem", texto: "Camadas bronze, silver e gold, como no Farol" },
  },
  {
    id: "relatorio-unificado",
    titulo: "Um relatório para duas marcas, lendo 2,6 vezes menos",
    decisao:
      "A camada organizada tinha uma coluna com defeito. Em vez de voltar ao dado bruto e pagar a varredura inteira, usei uma chave que o defeito não alcança.",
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
    noFarol: { href: "/linhagem", texto: "Camadas bronze, silver e gold, como no Farol" },
  },
  {
    id: "painel-status",
    titulo: "Painel de status que saiu de uma vez por dia para cada 10 minutos",
    decisao:
      "Tratei etapas, prazos e rótulos como configuração, para o mesmo painel servir a outros clientes. Quando a carga frequente bateu na cota de partições, abri mão da partição e mantive o cluster.",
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
    noFarol: { href: "/execucoes", texto: "Execuções acompanhadas de perto, como no Farol" },
  },
  {
    id: "migracao",
    titulo: "Migração de relatórios legados para o BigQuery, provando que nada mudou",
    decisao:
      "Total batendo não prova que um relatório está certo. Por isso criei um método que compara chave por chave e linha por linha, nos dois sentidos.",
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
    noFarol: { href: "/qualidade", texto: "Validação automática de dados, como nos testes do Farol" },
  },
  {
    id: "dam",
    titulo: "Aprovações sumiam sem dar erro, e eu redesenhei a carga",
    decisao:
      "Nenhum erro aparecia, então auditei 29 clientes contra a origem. Em vez de remendar o filtro, medi o custo de ler direto do banco e troquei o desenho da carga.",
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
    noFarol: { href: "/qualidade", texto: "Frescor e conferência de dados, como no Farol" },
  },
  {
    id: "join",
    titulo: "Relatório que mostrava 3% dos processos, corrigido com uma linha",
    decisao:
      "Contei as linhas em cada etapa, da origem ao relatório, até achar onde elas sumiam. A correção foi uma regra a mais.",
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
    decisao:
      "Recarregar a tabela deixaria os relatórios cerca de 3 horas sem dado. Preferi carregar ao lado e trocar só o texto corrigido.",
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
    decisao:
      "A IA entende a pergunta e escreve a consulta, mas nunca é a fonte do número. Validação, permissões e limite de custo ficam no código, e uma suíte de testes mede o acerto.",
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
    decisao:
      "A mesma ingestão se repetia de cliente em cliente, então transformei cada cliente em configuração: um arquivo YAML, com simulação antes de criar qualquer fluxo.",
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
    decisao:
      "Um erro aqui dá acesso a quem não deveria ter. Por isso testei em um modelo, medi o que seria carregado e incluí uma trava que desfaz a carga se algo não bater.",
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
    decisao:
      "Uma mudança em view pode quebrar o que depende dela. Coloquei as conferências antes da publicação e a restauração automática depois, sem guardar chave de acesso.",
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
    decisao:
      "Montei para rodar sozinho todo dia: reaproveita a sessão, guarda em cache o que se repete e tenta de novo quando o servidor falha.",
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
  medida: Medida;
};

/** Os casos em primeiro plano, por habilidade; o resto aparece em "Outros projetos". Os números vêm de CASOS. */
export const DESTAQUES: { habilidade: string; itens: Destaque[] }[] = [
  {
    habilidade: "Modelar pensando em custo",
    itens: [
      {
        caso: "materializacao",
        titulo: "Relatório que lê 380 vezes menos",
        numero: "0,2 GB",
        unidade: "por consulta, contra 79,9 GB antes",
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
        medida: {
          tipo: "barras",
          de: 60,
          para: 1.4,
          rotuloDe: "Como view: 60 a 90 TB por mês",
          rotuloPara: "Como tabela silver: 1,4 TB por mês",
        },
      },
    ],
  },
  {
    habilidade: "Migrar e garantir a qualidade",
    itens: [
      {
        caso: "migracao",
        titulo: "Migração provada linha a linha",
        numero: "99,97%",
        unidade: "das linhas idênticas ao legado, nenhum processo faltando",
        medida: {
          tipo: "etapas",
          etapas: ["Chave por chave", "Linha por linha", "Nos dois sentidos"],
          legenda: "O método de comparação com o legado",
        },
      },
      {
        caso: "dam",
        titulo: "Perda silenciosa de dados, achada e corrigida",
        numero: "Até 1 hora",
        unidade: "para uma aprovação nova aparecer",
        medida: {
          tipo: "etapas",
          etapas: [
            "29 clientes auditados",
            "Custo da origem medido",
            "Carga redesenhada",
            "Arquivos conferidos",
          ],
          legenda: "Da suspeita à correção",
        },
      },
    ],
  },
  {
    habilidade: "Automatizar a plataforma",
    itens: [
      {
        caso: "onboarding",
        titulo: "Ingestão de cliente novo por configuração",
        numero: "1 YAML",
        unidade: "por cliente novo, sem montar fluxos à mão",
        medida: {
          tipo: "etapas",
          etapas: ["YAML do cliente", "Simulação", "Fluxos criados", "Carga conferida"],
          legenda: "O caminho de um cliente novo",
        },
      },
      {
        caso: "ci-views",
        titulo: "CI/CD para views com três travas",
        numero: "Menos de 1 min",
        unidade: "por job, nos testes da pipeline",
        medida: {
          tipo: "etapas",
          etapas: ["Só SELECT", "Dry-run", "Schema igual", "Publicação"],
          legenda: "O caminho de uma mudança",
        },
      },
    ],
  },
  {
    habilidade: "Criar produtos de dados e IA",
    itens: [
      {
        caso: "assistente",
        titulo: "Perguntas em português viram SQL",
        numero: "86 de 87",
        unidade: "consultas corretas na avaliação",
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
        medida: {
          tipo: "acertos",
          certos: 98,
          total: 98,
          legenda: "Cada marca é uma carga seguida que deu certo depois do ajuste",
        },
      },
    ],
  },
];

/** Número curto dos casos que não estão em DESTAQUES. */
export const NUMEROS_OUTROS: Record<string, { numero: string; unidade: string }> = {
  "relatorio-unificado": { numero: "29 GiB", unidade: "por execução, contra 76 GiB antes, para duas marcas" },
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
