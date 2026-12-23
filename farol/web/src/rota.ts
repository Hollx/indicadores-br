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
