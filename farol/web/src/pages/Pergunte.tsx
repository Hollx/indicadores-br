import { useState, type FormEvent } from "react";

import { Painel, TituloTela } from "../componentes";

const BASE = import.meta.env.VITE_API_URL ?? "/api";
const MAXIMO = 400;

const SUGESTOES = [
  "Qual foi a Selic média em 2024?",
  "Qual foi o maior IPCA mensal da série?",
  "Quanto o Focus erra o IPCA com 12 meses de antecedência?",
  "O pipeline rodou hoje?",
  "Que colunas tem a tabela fct_indicadores_mensais?",
  "Como o Diego reduziu o custo de uma view de 80 GB?",
];

type Resposta = { status: string; resposta: string; ferramentas: string[] };

const ROTULO_FERRAMENTA: Record<string, string> = {
  consultar_indicadores: "camada gold (indicadores)",
  consultar_focus: "camada gold (Focus x realizado)",
  situacao_pipeline: "Airflow e frescor das fontes",
  consultar_catalogo: "catálogo do dbt",
};

export default function Pergunte() {
  const [pergunta, setPergunta] = useState("");
  const [enviada, setEnviada] = useState("");
  const [resposta, setResposta] = useState<Resposta | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function perguntar(texto: string) {
    const limpa = texto.trim();
    if (limpa.length < 3 || carregando) return;
    setCarregando(true);
    setErro(null);
    setResposta(null);
    setEnviada(limpa);
    try {
      const r = await fetch(`${BASE}/agente/perguntar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: limpa.slice(0, MAXIMO) }),
      });
      if (r.status === 429) {
        setErro("Muitas perguntas seguidas. Espere um minuto e tente de novo.");
        return;
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setResposta((await r.json()) as Resposta);
    } catch {
      setErro("Não consegui falar com o assistente agora. Tente de novo em instantes.");
    } finally {
      setCarregando(false);
    }
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void perguntar(pergunta);
  }

  return (
    <>
      <TituloTela
        titulo="Pergunte ao Farol"
        achado="Um assistente de IA que responde em português sobre os indicadores, o pipeline, o catálogo e a minha experiência. Os números vêm sempre das consultas do Farol, nunca da memória do modelo."
      />

      <Painel titulo="Sua pergunta">
        <form className="pergunte-form" onSubmit={enviar}>
          <textarea
            aria-label="Sua pergunta"
            value={pergunta}
            maxLength={MAXIMO}
            rows={3}
            placeholder="Ex.: Qual foi a Selic média em 2024?"
            onChange={(e) => setPergunta(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void perguntar(pergunta);
              }
            }}
          />
          <div className="pergunte-acoes">
            <span className="pergunte-contador">
              {pergunta.length}/{MAXIMO}
            </span>
            <button
              type="submit"
              className="botao-secundario"
              disabled={carregando || pergunta.trim().length < 3}
            >
              {carregando ? "Pensando…" : "Perguntar"}
            </button>
          </div>
        </form>
        <div className="pergunte-sugestoes" aria-label="Sugestões">
          {SUGESTOES.map((s) => (
            <button
              key={s}
              type="button"
              className="selo pergunte-sugestao"
              disabled={carregando}
              onClick={() => {
                setPergunta(s);
                void perguntar(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </Painel>

      {(carregando || resposta || erro) && (
        <Painel titulo="Resposta" descricao={enviada}>
          <div aria-live="polite">
            {carregando && <p className="pergunte-resposta pergunte-pensando">Consultando o Farol…</p>}
            {erro && <p className="aviso-indisponivel">{erro}</p>}
            {resposta && (
              <>
                {/* Texto puro: o React escapa tudo, nada da resposta vira HTML. */}
                <p className="pergunte-resposta">{resposta.resposta}</p>
                {resposta.ferramentas.length > 0 && (
                  <p className="pergunte-fontes">
                    Fonte: {resposta.ferramentas.map((f) => ROTULO_FERRAMENTA[f] ?? f).join(", ")}
                  </p>
                )}
              </>
            )}
          </div>
        </Painel>
      )}

      <p className="pergunte-nota">
        Cada pergunta é independente (sem histórico) e há um limite de uso por pessoa e por dia. As respostas
        são só em texto e só sobre o que existe no Farol. O modelo é o DeepSeek, e as perguntas ficam
        registradas para avaliar a qualidade do assistente.
      </p>
    </>
  );
}
