import { ArrowRightIcon, ArrowUpIcon } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState, type FormEvent } from "react";

import AITextLoading from "@/components/kokonutui/ai-text-loading";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const BASE = import.meta.env.VITE_API_URL ?? "/api";
const MAXIMO = 400;

type Link = { titulo: string; href: string };
type Resposta = { status: string; resposta: string; ferramentas: string[]; links?: Link[] };
type Turno = { id: number; pergunta: string; resposta?: Resposta; erro?: string };

const ROTULO_FERRAMENTA: Record<string, string> = {
  consultar_indicadores: "indicadores (camada gold)",
  consultar_focus: "previsões do Focus (camada gold)",
  situacao_pipeline: "Airflow e frescor das fontes",
  consultar_catalogo: "catálogo do dbt",
};

/** "/projetos/dam" é daqui; "//outro.site" não. "#/..." é o formato antigo. */
const interno = (l: Link) => /^(\/(?!\/)|#\/)/.test(l.href);

/** Só links do próprio site e os dois perfis conhecidos: nada que venha do modelo vira outro endereço. */
function linkSeguro(l: Link) {
  return (
    interno(l) ||
    l.href.startsWith("https://www.linkedin.com/in/") ||
    l.href.startsWith("https://github.com/Hollx")
  );
}

function RespostaDoTurno({ turno }: { turno: Turno }) {
  if (turno.erro) return <p className="text-lg">{turno.erro}</p>;
  if (!turno.resposta) {
    return (
      <AITextLoading
        className="justify-start text-lg font-medium text-foreground dark:text-foreground"
        label="Procurando a resposta"
        texts={["Lendo a pergunta", "Consultando os dados", "Escrevendo a resposta"]}
      />
    );
  }
  const { resposta, ferramentas, links = [] } = turno.resposta;
  const fontes = ferramentas.map((f) => ROTULO_FERRAMENTA[f]).filter(Boolean);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Texto puro: o React escapa tudo, nada da resposta vira HTML. */}
      <p className="max-w-[68ch] text-lg leading-relaxed whitespace-pre-line">{resposta}</p>
      {links.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Onde ver no site">
          {links.filter(linkSeguro).map((l) => (
            <li key={l.href}>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="h-auto min-h-10 bg-background py-2 whitespace-normal hover:bg-accent"
              >
                <a
                  className="text-left text-foreground no-underline"
                  href={l.href}
                  {...(interno(l) ? {} : { target: "_blank", rel: "noreferrer" })}
                >
                  {l.titulo}
                  <ArrowRightIcon />
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {fontes.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">Fonte: {[...new Set(fontes)].join(", ")}</p>
      )}
    </motion.div>
  );
}

/** Caixa de pergunta com as respostas acima. Cada pergunta vai sozinha para a API, sem histórico. */
export function Assistente({ sugestoes }: { sugestoes: string[] }) {
  const [pergunta, setPergunta] = useState("");
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [carregando, setCarregando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);

  async function perguntar(texto: string) {
    const limpa = texto.trim().slice(0, MAXIMO);
    if (limpa.length < 3 || carregando) return;
    const id = Date.now();
    const fechar = (parte: Partial<Turno>) =>
      setTurnos((t) => t.map((x) => (x.id === id ? { ...x, ...parte } : x)));
    setCarregando(true);
    setPergunta("");
    setTurnos((t) => [...t, { id, pergunta: limpa }]);
    try {
      const r = await fetch(`${BASE}/agente/perguntar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: limpa }),
      });
      if (r.status === 429) {
        fechar({ erro: "Muitas perguntas seguidas. Espere um minuto e tente de novo." });
        return;
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      fechar({ resposta: (await r.json()) as Resposta });
    } catch {
      fechar({ erro: "Não consegui falar com o assistente agora. Tente de novo em instantes." });
    } finally {
      setCarregando(false);
      campo.current?.focus({ preventScroll: true });
    }
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    void perguntar(pergunta);
  }

  return (
    <div>
      <div aria-live="polite">
        {turnos.map((t) => (
          <article key={t.id} className="mb-10">
            <h3 className="mb-3 w-fit max-w-full rounded-lg bg-accent px-4 py-2.5 text-base font-medium">
              {t.pergunta}
            </h3>
            <RespostaDoTurno turno={t} />
          </article>
        ))}
      </div>
      <form onSubmit={enviar} className="relative">
        <Textarea
          ref={campo}
          aria-label="Sua pergunta"
          value={pergunta}
          maxLength={MAXIMO}
          rows={2}
          placeholder="Escreva sua pergunta"
          className="min-h-28 resize-none rounded-xl bg-background p-5 pr-20 text-lg shadow-none md:text-lg dark:bg-background"
          onChange={(e) => setPergunta(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void perguntar(pergunta);
            }
          }}
        />
        <Button
          type="submit"
          className="absolute right-4 bottom-4 size-11 rounded-lg active:scale-95"
          disabled={carregando || pergunta.trim().length < 3}
          aria-label="Enviar pergunta"
        >
          <ArrowUpIcon className="size-5" />
        </Button>
      </form>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sugestões de pergunta">
        {sugestoes.map((s) => (
          <li key={s}>
            <Button
              type="button"
              variant="outline"
              className="h-auto min-h-10 border-input bg-background py-2 text-left text-[15px] font-normal whitespace-normal shadow-none"
              disabled={carregando}
              onClick={() => void perguntar(s)}
            >
              {s}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
