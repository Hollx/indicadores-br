import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createServer, defineConfig, type Plugin } from "vite";

// Em desenvolvimento, /api vai para a API local (uvicorn na porta 8010) ou para FAROL_API_URL.
const API = process.env.FAROL_API_URL ?? "http://localhost:8010";

const PROXY = {
  "/api": {
    target: API,
    changeOrigin: true,
    // A API local não tem o prefixo /api; um site publicado tem.
    rewrite: (caminho: string) => (process.env.FAROL_API_URL ? caminho : caminho.replace(/^\/api/, "")),
  },
};

/**
 * Depois do build, grava um HTML por página com o texto já dentro (src/gerar.tsx): buscadores,
 * prévias de link e leitores sem JavaScript veem o conteúdo.
 */
function paginasProntas(): Plugin {
  let saida = "dist";
  return {
    name: "paginas-prontas",
    apply: "build",
    configResolved: (c) => {
      saida = resolve(c.root, c.build.outDir);
    },
    closeBundle: async () => {
      const vite = await createServer({
        appType: "custom",
        logLevel: "error",
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true, include: [] },
      });
      try {
        const { gerar } = await vite.ssrLoadModule("/src/gerar.tsx");
        const modelo = await readFile(resolve(saida, "index.html"), "utf8");
        const arquivos: { arquivo: string; conteudo: string }[] = gerar(modelo);
        for (const { arquivo, conteudo } of arquivos) {
          const destino = resolve(saida, arquivo);
          await mkdir(dirname(destino), { recursive: true });
          await writeFile(destino, conteudo);
        }
        console.log(`${arquivos.length} arquivos de página gerados`);
      } finally {
        await vite.close();
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), paginasProntas()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { proxy: PROXY },
  preview: { proxy: PROXY },
});
