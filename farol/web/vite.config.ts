import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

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

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { proxy: PROXY },
  preview: { proxy: PROXY },
});
