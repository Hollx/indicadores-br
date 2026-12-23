import { useSyncExternalStore } from "react";

function assinar(avisar: () => void) {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
}

/** O endereço depois do #, atualizado a cada navegação: "#/experiencia?caso=dam". */
export function useRota() {
  const hash = useSyncExternalStore(assinar, () => window.location.hash);
  const [caminho, busca = ""] = hash.replace(/^#\/?/, "").split("?");
  return { hash, caminho, parametros: new URLSearchParams(busca) };
}

/** Endereço da página de projetos com um projeto aberto e um filtro: cada estado tem link e volta no navegador. */
export function linkDoProjeto(caso: string | null, filtro: string | null) {
  const busca = new URLSearchParams();
  if (caso) busca.set("caso", caso);
  if (filtro) busca.set("filtro", filtro);
  const texto = busca.toString();
  return `#/projetos${texto ? `?${texto}` : ""}`;
}
