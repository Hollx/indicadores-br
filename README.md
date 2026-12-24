# indicadores-br

Pipeline de dados de ponta a ponta com indicadores econômicos públicos do Brasil (Selic, IPCA, IGP-M e dólar) e as expectativas do mercado para eles (Boletim Focus), construído com **custo zero**.

O objetivo é praticar e demonstrar, num repositório público, a stack moderna de engenharia de dados: **Airflow** para orquestração, **dbt** para transformação e testes de qualidade, **Terraform** para infraestrutura como código, **BigQuery** como warehouse em arquitetura **Medallion** (Bronze/Silver/Gold), **shell script** para operação do servidor e **GitHub Actions** para CI.

## Arquitetura

```
API SGS do Banco Central + API Olinda (Boletim Focus), sem chave e sem custo
        │
        ▼  Airflow 3, execução diária no servidor próprio
  data/raw/ (NDJSON particionado por data, histórico no servidor)
        │  load job (gratuito)
        ▼
  BigQuery  bronze.sgs_observacoes  +  bronze.focus_expectativas_mensais
        │  dbt (views)
        ▼
  BigQuery  silver.stg_sgs__observacoes  +  silver.stg_focus__expectativas_mensais
            silver.series_sgs (seed)
        │  dbt (tabelas)
        ▼
  BigQuery  gold.fct_indicadores_mensais  ──▶  Farol (FastAPI + React)
            gold.fct_expectativa_vs_realizado (o que o mercado esperava x o que aconteceu)

Terraform: datasets bronze/silver/gold, service accounts e IAM mínimo
GitHub Actions: CI (lint, testes Python e do Farol, build do front, shellcheck, terraform validate, dbt parse)
                e CD: com tudo verde num push na main, deploy automático no servidor
Shell: bootstrap da VPS, deploy, backup do banco do Airflow, healthcheck
```

## Stack e custo

| Peça | Ferramenta | Custo |
|---|---|---|
| Fontes | API SGS e API Olinda (Expectativas de Mercado) do Banco Central | Grátis |
| Orquestração | Apache Airflow 3 (LocalExecutor) | Grátis (servidor próprio) |
| Data lake bruto | Arquivos NDJSON no servidor (`data/raw/`) | Grátis |
| Warehouse | BigQuery **sandbox** (sem cartão de crédito) | Grátis |
| Transformação e qualidade | dbt Core + dbt-bigquery | Grátis |
| Infraestrutura | Terraform (provider google) | Grátis |
| CI | GitHub Actions (repositório público) | Grátis |
| Monitoramento, governança e visualização | Farol: API em FastAPI e telas em React + TypeScript com gráficos próprios (`farol/`, ver `docs/FAROL.md`) | Grátis (servidor próprio) |

### Limites do BigQuery sandbox (e como o projeto lida com eles)

- **Tabelas expiram em 60 dias.** O dbt reconstrói Silver e Gold a cada execução, e o histórico bruto fica salvo em `data/raw/` no servidor, então a Bronze pode ser recarregada a qualquer momento.
- **Sem DML (`INSERT`, `UPDATE`, `MERGE`).** Por isso a Bronze é carregada com load job em modo `WRITE_TRUNCATE`, e o dbt usa só materializações `view` e `table`, sem modelos incrementais.
- **Cota gratuita:** 10 GB de armazenamento e 1 TB de consulta por mês. O volume deste projeto fica em poucos MB. O `profiles.yml` ainda define `maximum_bytes_billed` como proteção.

## Como rodar

### 1. GCP (uma vez)

1. Crie um projeto no [console do GCP](https://console.cloud.google.com/), logado com a conta que vai ser dona do portfólio, **sem** conta de faturamento. O BigQuery entra em modo sandbox.
2. Crie uma configuração gcloud só para este projeto. Ela não interfere nas outras contas da máquina:

   ```bash
   gcloud config configurations create pessoal
   gcloud auth login                          # escolha a conta do portfólio no navegador
   gcloud config set project SEU-PROJETO
   gcloud config configurations activate default   # volta para a configuração anterior, se quiser
   ```

3. Provisione a infraestrutura:

   ```bash
   cp terraform/terraform.tfvars.example terraform/terraform.tfvars   # preencha project_id
   make tf-init tf-plan tf-apply
   ./scripts/criar-chave-sa.sh             # gera secrets/sa.json para o Airflow
   ./scripts/criar-chave-sa.sh dashboard   # gera secrets/sa-dashboard.json para o Farol (só leitura na Gold)
   ```

Os comandos `make tf-*` e o `criar-chave-sa.sh` sempre usam a configuração `pessoal` (troque com `GCLOUD_CONFIG=outra`), qualquer que seja a configuração ativa. Antes de rodar, `scripts/gcp-token.sh` confere que ela tem conta logada e aponta para o mesmo `project_id` do `terraform.tfvars`; se não, para com erro. O Terraform recebe só um token temporário (`GOOGLE_OAUTH_ACCESS_TOKEN`), então **não use** `gcloud auth application-default login`: essa credencial é global da máquina e não segue a configuração.

### 2. Servidor com Docker

Este é o caminho para rodar o projeto numa VPS sua. O servidor do autor roda os mesmos serviços sem Docker, atrás de um túnel da Cloudflare (ver [`docs/SITE.md`](docs/SITE.md)).

```bash
./scripts/bootstrap-vps.sh      # checa o Docker, cria pastas e gera o .env com senhas aleatórias
# edite .env: GCP_PROJECT_ID
# copie secrets/sa.json e secrets/sa-dashboard.json para a VPS (scp), com permissão 600,
# e rode o bootstrap de novo para acertar o dono de cada chave
make up
```

A interface do Airflow fica presa em `127.0.0.1:8080`, de propósito. Para acessá-la a partir da sua máquina, use um túnel SSH:

```bash
ssh -L 8080:127.0.0.1:8080 usuario@sua-vps
# abra http://localhost:8080
```

O Farol fica em `127.0.0.1:3010` pelo mesmo túnel. Para publicar com HTTPS por um Caddy já existente na máquina, `COMPOSE_FILE=docker-compose.yaml:docker-compose.vps.yaml` no `.env` liga o container à rede dele.

Como a porta só existe dentro da VPS, o Airflow roda com o gerenciador de autenticação simples e todos os usuários como admin. **Não** exponha a porta 8080 publicamente sem antes configurar autenticação.

### 3. Operação

| Comando | O que faz |
|---|---|
| `make deploy` | `git pull`, build da imagem e `up -d` |
| `make backup` | Dump do banco do Airflow com retenção de 7 dias |
| `make health` | Checa a saúde do Airflow (código de saída ≠ 0 se falhar, bom para cron) |
| `make test` | Testes unitários do extrator |
| `make dbt-build` | `dbt build` dentro do container |

Sugestão de cron na VPS:

```cron
0 3 * * * cd /opt/indicadores-br && ./scripts/backup-airflow-db.sh >> backups/backup.log 2>&1
*/15 * * * * cd /opt/indicadores-br && ./scripts/healthcheck.sh >> logs/health.log 2>&1
```

### 4. Fase 2: PySpark e Databricks

A Silver e a Gold do dbt reescritas em **PySpark** (`spark/indicadores_spark/transformacoes.py`), como funções puras sobre DataFrames. O mesmo código roda localmente (saída em Parquet) e no **Databricks Free Edition** (saída em tabelas **Delta** no Unity Catalog).

- **Mesma janela que o dbt:** cada execução do Airflow substitui a Bronze do BigQuery, então o job lê só a partição `dt=` mais recente (`--todas-particoes` lê o histórico inteiro).
- **Reconciliação linha a linha:** `make spark-reconcile` compara a Gold do Spark com `gold.fct_indicadores_mensais` do BigQuery, mês a mês e coluna a coluna, e sai com código ≠ 0 se algo divergir. Execução de 2026-11-11: 61 meses, 0 divergências.
- **Testes no CI:** o job `spark` do GitHub Actions roda o PySpark com Java 17 (tipagem com `try_cast`, deduplicação por janela, pivot mensal, IPCA acumulado em 12 meses e a própria reconciliação).

```bash
make spark-venv                       # venv separado com PySpark 4 (precisa de Java 17+)
make spark-raw-sync VPS=usuario@host  # copia a última partição de data/raw da VPS
make spark-run                        # Bronze -> Silver -> Gold em data/lakehouse/ (Parquet)
make spark-test
make spark-reconcile GCP_PROJECT_ID=SEU-PROJETO
```

**Databricks (Free Edition, sem custo):** a Free Edition não tem saída de rede para a API do BC nem para o BigQuery, então a Bronze e o catálogo de séries chegam por upload para um Volume do Unity Catalog. O pacote `indicadores_spark` vira um wheel (gerado pelo Asset Bundle `databricks.yml` e guardado em outro Volume), e o job serverless roda como `python_wheel_task` (`indicadores_spark/job_databricks.py`), gravando `silver_sgs_observacoes` e `gold_indicadores_mensais` como tabelas **Delta** gerenciadas. Execução de 2026-11-11: 3201 linhas na Silver e 61 meses na Gold, os mesmos números do Spark local.

Por que wheel e Volume: no serverless da Free Edition, ler arquivos do workspace (importar o pacote via `sys.path`, instalar um wheel guardado no workspace, e até o script de entrada) falhou com `OSError: [Errno 5] Input/output error`. Com o código no wheel e os dados no Volume, o job não depende de arquivo nenhum do workspace.

```bash
databricks auth login --host https://SEU-WORKSPACE.cloud.databricks.com
make databricks-upload databricks-deploy databricks-run
```

## Estrutura

```
airflow/          Dockerfile, DAG e código de extração/carga (testável sem Airflow)
farol/            Farol: API (FastAPI) e telas (React + TypeScript) de monitoramento, governança e visualização
dbt/              projeto dbt: sources, modelos silver/gold, seed, testes
spark/            fase 2: pacote PySpark (transformações, job local, job Databricks,
                  reconciliação) e testes; databricks.yml implanta o job serverless
terraform/        datasets, service account e IAM no GCP
scripts/          shell scripts de operação da VPS
tests/            testes unitários (pytest)
.github/workflows CI
```

## Decisões de projeto

- **Extração idempotente:** cada execução baixa uma janela fixa de histórico (`SGS_ANOS_HISTORICO`) e substitui a Bronze. Reexecutar um dia não duplica dados.
- **Deduplicação na Silver:** `qualify row_number()` mantém a observação mais recente por série e data.
- **Qualidade de dados no dbt:** testes `not_null`, `unique`, `relationships`, `accepted_values`, freshness da fonte e testes singulares (duplicidade, faixa plausível do IPCA).
- **dbt num venv separado** dentro da imagem do Airflow, para não conflitar com as dependências do Airflow.
- **Least privilege:** a service account do pipeline só tem `bigquery.jobUser` no projeto e `dataEditor` nos três datasets. A do Farol (`dashboard`) tem `jobUser` e `dataViewer` só na Gold.
- **Visualização sem SQL livre:** o Farol só executa consultas fixas e parametrizadas na Gold, com cache e teto de bytes por consulta; o navegador nunca envia SQL. A credencial vem de `GOOGLE_APPLICATION_CREDENTIALS`.
- **Arquivos do dbt fora do checkout:** `logs` e `target` vão para pastas graváveis pelo container (`DBT_LOG_PATH`, `DBT_TARGET_PATH`), porque o código montado na VPS é do root e o Airflow roda sem root.

## Próximos passos

- [x] Farol: monitoramento, governança, qualidade e visualização (substituiu o dashboard em Evidence)
- [ ] Mais fontes (IBGE SIDRA)
- [x] Fase 2a: PySpark local refazendo Silver e Gold a partir de `data/raw/`, com testes no CI e reconciliação contra o dbt (61 meses, 0 divergências)
- [ ] Carregar o Parquet do Spark no BigQuery e disparar o job Spark pelo Airflow
- [x] Fase 2b: Databricks Free Edition como lakehouse paralelo (NDJSON num Volume, mesmo código PySpark gerando tabelas Delta, deploy por Asset Bundles, wheel + `python_wheel_task`)
- [ ] Disparar o job do Databricks pelo Airflow
- [x] Tirar o projeto da VPS antiga (dez/2026)

Configuração e manutenção do site: [`docs/SITE.md`](docs/SITE.md)

Guia completo do projeto (ferramentas, arquitetura, histórico): [`docs/GUIA-DO-PROJETO.md`](docs/GUIA-DO-PROJETO.md)
