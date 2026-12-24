# Site diegoobara.com.br: configuração e manutenção

Referência para mudar o site sem precisar redescobrir como ele funciona. O Farol (API, dados e telas do pipeline) está em [`FAROL.md`](FAROL.md).

Conferido em 23/12/2026.

## Onde mudar cada coisa

| Quero mudar | Arquivo |
|---|---|
| Textos, projetos, trajetória, contato | `farol/web/src/conteudo/autor.ts` (depois, `npm run portfolio`) |
| Título e descrição de cada página | `farol/web/src/metadados.ts` |
| Endereços e links antigos | `farol/web/src/rota.ts` |
| HTML pronto, mapa do site | `farol/web/src/gerar.tsx` e o plugin em `farol/web/vite.config.ts` |
| Tela inicial, lista e página de projeto | `farol/web/src/pages/Inicio.tsx` e `Projetos.tsx` |
| Páginas que o assistente pode indicar | `farol/api/farol_api/agente/ferramentas.py` |
| Regras e limites do assistente | `farol/api/farol_api/agente/` |

## Conteúdo

- `autor.ts` é a fonte única. `npm run portfolio` copia o texto para `farol/api/farol_api/agente/portfolio.json`, que o assistente lê. O CI falha se os dois divergirem.
- Projeto novo: um item em `CASOS`, com `id`, `titulo` e `decisao`. Para aparecer entre os principais, entra em `DESTAQUES`; senão, precisa de um número em `NUMEROS_OUTROS`. A página, o título, o mapa do site e o link do assistente saem sozinhos.

Regras de texto:

- Nada de nome de cliente, de sistema interno ou da empresa. Casos vindos do trabalho são anonimizados e revisados antes de publicar.
- Todo número precisa ter sido medido. O que só rodou em teste é descrito como teste.

## Endereços

| Endereço | Página |
|---|---|
| `/` | Início |
| `/projetos` e `/projetos?filtro=ia` | Lista |
| `/projetos/dam` | Um projeto (`farol` é o projeto aberto) |
| `/trajetoria`, `/pergunte` | Trajetória e assistente |
| `/indicadores`, `/execucoes`, `/qualidade`, `/catalogo`, `/linhagem` | Telas do Farol |

Os endereços antigos com `#` (`#/experiencia?caso=dam`) já foram compartilhados e continuam funcionando: `traduzirAntigo`, em `rota.ts`, leva ao novo.

## HTML pronto

O `vite build` grava um HTML por página (`dist/projetos/dam/index.html`) com texto, título, descrição e endereço canônico próprios, além do `sitemap.xml`. Buscadores e prévias de link leem o conteúdo sem JavaScript. As telas que só mostram dados da API recebem apenas título e descrição.

O nginx precisa procurar esse arquivo:

```nginx
try_files $uri $uri/index.html /index.html;
```

Sem `$uri/index.html` o site funciona no navegador, mas todo endereço devolve o HTML do início para quem não roda JavaScript. Para conferir em produção:

```bash
curl -s https://diegoobara.com.br/projetos/dam | grep -o '<title>[^<]*'
# esperado: Perda silenciosa de dados, achada e corrigida · Diego Obara
```

## Rodar e testar

```bash
cd farol/web && npm ci
FAROL_API_URL=https://diegoobara.com.br npm run dev   # telas locais com os dados publicados
npm run format:check && npm run portfolio:check && npm run build
cd ../api && .venv/bin/pytest -q
```

## Publicação

Push na `main` → CI → deploy automático → conferência do `/api/saude`. O workflow `monitor` testa o site a cada 30 minutos e o GitHub avisa por e-mail se falhar. O `avaliacao-agente` só roda quando o assistente muda, com mínimo de 85% de acerto.

O servidor de produção não usa Docker e tem configuração de nginx própria: **mudar `farol/web/nginx.conf` não basta**, a mesma linha precisa ser aplicada lá. Os detalhes do servidor ficam fora deste repositório, que é público.

## Domínio e e-mail

- DNS na Cloudflare. O site chega ao servidor por um túnel, sem porta aberta.
- `contato@diegoobara.com.br` é um encaminhamento do Cloudflare Email Routing: só recebe. Responder com esse endereço exigiria um serviço de envio.

## Pendências

- [ ] Aplicar `$uri/index.html` no nginx de produção.
- [ ] Ligar "Always Use HTTPS" na Cloudflare: `http://` ainda responde sem redirecionar.
- [ ] Redirecionar `www` para o endereço principal (hoje os dois respondem; o endereço canônico evita a duplicação nos buscadores).
- [ ] Publicar um registro DMARC: o domínio não envia e-mail, então `p=reject` impede que alguém se passe por ele.
- [ ] Enviar o `sitemap.xml` ao Google Search Console.
