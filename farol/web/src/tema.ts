import { useSyncExternalStore } from "react";

/** Preferência de tema: segue o sistema ("auto") ou fixa claro/escuro. Guardada só neste navegador. */
export type Preferencia = "auto" | "claro" | "escuro";
export type Efetivo = "claro" | "escuro";

const CHAVE = "farol-tema";
const EVENTO = "farol-tema";
const midia = () => window.matchMedia("(prefers-color-scheme: dark)");

export function lerPreferencia(): Preferencia {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === "claro" || v === "escuro" ? v : "auto";
  } catch {
    return "auto";
  }
}

export function efetivo(pref: Preferencia): Efetivo {
  if (pref !== "auto") return pref;
  return midia().matches ? "escuro" : "claro";
}

export function aplicar(pref: Preferencia) {
  const raiz = document.documentElement;
  if (pref === "auto") raiz.removeAttribute("data-tema");
  else raiz.setAttribute("data-tema", pref);
  try {
    if (pref === "auto") localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, pref);
  } catch {
    /* navegação privada: o tema vale só nesta visita */
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  const m = midia();
  window.addEventListener(EVENTO, avisar);
  m.addEventListener("change", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    m.removeEventListener("change", avisar);
  };
}

/** Tema em uso agora, atualizado quando a pessoa troca ou quando o sistema muda. No build, vale o claro. */
export function useTema(): { efetivo: Efetivo } {
  return {
    efetivo: useSyncExternalStore<Efetivo>(
      assinar,
      () => efetivo(lerPreferencia()),
      () => "claro",
    ),
  };
}
