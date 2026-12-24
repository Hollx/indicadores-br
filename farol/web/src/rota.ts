import { useMemo, useSyncExternalStore } from "react";

const EVENTO = "farol-rota";

export type Rota = {
  /** Primeira parte do endereço: "" é o início; "projetos", "trajetoria", "qualidade"... */
  caminho: string;
  /** Projeto aberto em "/projetos/dam". */
  caso: string | null;
  filtro: string | null;
};

export function lerRota(endereco: string): Rota {
  const [caminhoInteiro, busca = ""] = endereco.split("?");
  const [caminho = "", caso = null] = caminhoInteiro.split("/").filter(Boolean);
  return { caminho, caso, filtro: new URLSearchParams(busca).get("filtro") };
}

/** Endereço da lista (caso nulo), de um projeto ou da trajetória. O filtro acompanha a navegação. */
export function linkDoProjeto(caso: string | null, filtro: string | null) {
  if (caso === "trajetoria") return "/trajetoria";
  return `/projetos${caso ? `/${caso}` : ""}${filtro ? `?${new URLSearchParams({ filtro })}` : ""}`;
}

// Nomes de telas que já mudaram.
const APELIDOS: Record<string, string> = {
  painel: "",
  inicio: "",
  monitoramento: "execucoes",
  governanca: "catalogo",
};

/** Os endereços com "#" já foram compartilhados: "#/experiencia?caso=dam" leva a "/projetos/dam". */
export function traduzirAntigo(hash: string): string | null {
  if (!hash.startsWith("#/")) return null;
  const [caminho, busca = ""] = hash.slice(2).split("?");
  const parametros = new URLSearchParams(busca);
  const caso = parametros.get("caso");
  const filtro = parametros.get("filtro");
  if (caso) return linkDoProjeto(caso, filtro);
  if (caminho === "projetos" || filtro) return linkDoProjeto(null, filtro);
  if (caminho === "experiencia") return "/trajetoria";
  return `/${APELIDOS[caminho] ?? caminho}`;
}

// No build não existe window: o endereço da página que está sendo gerada fica aqui.
let enderecoNoBuild = "/";
export function definirEnderecoNoBuild(endereco: string) {
  enderecoNoBuild = endereco;
}

function assinar(avisar: () => void) {
  window.addEventListener("popstate", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

/** O endereço atual, atualizado a cada navegação. */
export function useRota(): Rota {
  const endereco = useSyncExternalStore(
    assinar,
    () => window.location.pathname + window.location.search,
    // O HTML pronto não conhece o filtro; ele entra logo depois da hidratação.
    () => (typeof window === "undefined" ? enderecoNoBuild : window.location.pathname),
  );
  return useMemo(() => lerRota(endereco), [endereco]);
}

function trocarAntigo() {
  const novo = traduzirAntigo(window.location.hash);
  if (novo === null) return;
  window.history.replaceState(null, "", novo);
  window.dispatchEvent(new Event(EVENTO));
}

/** Links internos trocam de tela sem recarregar. Arquivos, outras abas e outros sites seguem o normal. */
function aoClicar(evento: MouseEvent) {
  if (evento.defaultPrevented || evento.button !== 0) return;
  if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
  const link = (evento.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link || link.target || link.hasAttribute("download")) return;
  const url = new URL(link.href);
  if (url.origin !== window.location.origin || /\.\w+$/.test(url.pathname) || url.hash) return;
  evento.preventDefault();
  if (url.pathname + url.search === window.location.pathname + window.location.search) return;
  window.history.pushState(null, "", url.pathname + url.search);
  window.dispatchEvent(new Event(EVENTO));
}

export function iniciarRota() {
  trocarAntigo();
  window.addEventListener("hashchange", trocarAntigo);
  document.addEventListener("click", aoClicar);
}
