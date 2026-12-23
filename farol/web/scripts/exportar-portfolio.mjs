// Exporta o conteúdo de src/conteudo/autor.ts para o JSON que o agente da API lê.
// Fonte única: o texto do portfólio só é editado em autor.ts. O CI roda este script e
// falha se o JSON commitado estiver diferente (npm run portfolio:check).
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const destino = fileURLToPath(new URL("../../api/farol_api/agente/portfolio.json", import.meta.url));
const m = await import("../src/conteudo/autor.ts");
const json =
  JSON.stringify({ autor: m.AUTOR, cargos: m.CARGOS, formacao: m.FORMACAO, casos: m.CASOS }, null, 1) + "\n";

if (process.argv.includes("--check")) {
  if (readFileSync(destino, "utf8") !== json) {
    console.error("portfolio.json desatualizado: rode npm run portfolio na pasta farol/web");
    process.exit(1);
  }
} else {
  writeFileSync(destino, json);
}
