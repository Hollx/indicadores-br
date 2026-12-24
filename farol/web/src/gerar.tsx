import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import App from "./App";
import { AUTOR } from "./conteudo/autor";
import { metadadosDe, PAGINAS_DO_SITE, SITE } from "./metadados";
import { definirEnderecoNoBuild, lerRota } from "./rota";

const escapar = (t: string) =>
  t.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function trocar(html: string, de: RegExp, para: string) {
  if (!de.test(html)) throw new Error(`index.html mudou: não encontrei ${de}`);
  return html.replace(de, () => para);
}

function pagina(modelo: string, endereco: string, comTexto: boolean) {
  const m = metadadosDe(lerRota(endereco));
  const titulo = escapar(m.titulo);
  const descricao = escapar(m.descricao);
  const url = `${SITE}${m.caminho}`;
  let html = trocar(modelo, /<title>[^<]*<\/title>/, `<title>${titulo}</title>`);
  html = trocar(
    html,
    /<meta\s+name="description"[^>]*>/,
    `<meta name="description" content="${descricao}" />`,
  );
  html = trocar(
    html,
    /<meta\s+property="og:title"[^>]*>/,
    `<meta property="og:title" content="${titulo}" />`,
  );
  html = trocar(
    html,
    /<meta\s+property="og:description"[^>]*>/,
    `<meta property="og:description" content="${descricao}" />`,
  );
  html = trocar(
    html,
    /<meta\s+property="og:url"[^>]*>/,
    `<meta property="og:url" content="${url}" />\n    <link rel="canonical" href="${url}" />`,
  );
  if (endereco === "/") {
    const pessoa = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: AUTOR.nome,
      jobTitle: AUTOR.cargo,
      url: `${SITE}/`,
      email: AUTOR.email,
      sameAs: [AUTOR.linkedin, AUTOR.github],
    };
    html = trocar(
      html,
      /<\/head>/,
      `  <script type="application/ld+json">${JSON.stringify(pessoa).replaceAll("<", "\\u003c")}</script>\n  </head>`,
    );
  }
  if (!comTexto) return html;
  definirEnderecoNoBuild(endereco);
  const corpo = renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  return trocar(html, /<div id="root"><\/div>/, `<div id="root" data-pagina="${endereco}">${corpo}</div>`);
}

/** Um arquivo HTML por página, com texto, título e prévia próprios, mais o mapa do site. */
export function gerar(modelo: string): { arquivo: string; conteudo: string }[] {
  const arquivos = PAGINAS_DO_SITE.map(({ endereco, comTexto }) => ({
    arquivo: `${endereco.slice(1)}/index.html`.replace(/^\//, ""),
    conteudo: pagina(modelo, endereco, comTexto),
  }));
  const urls = PAGINAS_DO_SITE.map((p) => `  <url><loc>${SITE}${p.endereco}</loc></url>`).join("\n");
  arquivos.push({
    arquivo: "sitemap.xml",
    conteudo: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  });
  return arquivos;
}
