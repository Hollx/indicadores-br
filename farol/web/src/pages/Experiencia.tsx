import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { TituloTela } from "../componentes";
import { AUTOR, CARGOS, CASOS, DESTAQUES, FORMACAO, type Caso, type Destaque } from "../conteudo/autor";
import { Explica } from "../glossario";
import { DesenhoDaMedida } from "../medida";
import { Surge } from "../movimento";
import { useRota } from "../rota";

const PORID = new Map(CASOS.map((c) => [c.id, c]));
const IDS_DESTAQUE = new Set(DESTAQUES.flatMap((d) => d.itens.map((i) => i.caso)));
const OUTROS = CASOS.filter((c) => !IDS_DESTAQUE.has(c.id));

function Feito({ caso }: { caso: Caso }) {
  const externo = caso.noFarol?.href.startsWith("http");
  return (
    <div className="max-w-[72ch] text-base leading-relaxed">
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {caso.feito.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p className="mt-4">
        <strong className="font-semibold">Resultado: </strong>
        {caso.resultado}
      </p>
      <p className="mt-4 text-muted-foreground">{caso.ferramentas.join(", ")}</p>
      {caso.noFarol && (
        <a
          className="mt-4 inline-flex items-center gap-1.5 font-medium text-primary"
          href={caso.noFarol.href}
          {...(externo ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {caso.noFarol.texto}
          <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
        </a>
      )}
    </div>
  );
}

type Abertura = { abertos: string[]; mudar: (v: string[]) => void };

function CasoEmDestaque({
  destaque,
  invertido,
  abertos,
  mudar,
}: { destaque: Destaque; invertido: boolean } & Abertura) {
  const caso = PORID.get(destaque.caso)!;
  return (
    <article id={`caso-${caso.id}`} className="scroll-mt-24 rounded-xl bg-ground p-6 md:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Surge className={cn(invertido && "lg:order-2")}>
          <h3 className="text-2xl leading-snug font-semibold tracking-tight text-balance md:text-[28px]">
            {destaque.titulo}
          </h3>
          <p className="mt-6 text-5xl leading-none font-semibold tracking-tight tabular-nums md:text-7xl">
            {destaque.numero}
          </p>
          <p className="mt-3 text-lg">{destaque.unidade}</p>
          <p className="mt-6 max-w-[56ch] text-base leading-relaxed">{caso.problema}</p>
        </Surge>
        <DesenhoDaMedida medida={destaque.medida} />
      </div>
      <Accordion type="multiple" value={abertos} onValueChange={mudar} className="mt-6">
        <AccordionItem value={caso.id}>
          <AccordionTrigger className="w-fit flex-none items-center gap-2 text-base text-primary">
            O que eu fiz
          </AccordionTrigger>
          <AccordionContent>
            <Feito caso={caso} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </article>
  );
}

export default function Experiencia() {
  const { hash, parametros } = useRota();
  const pedido = parametros.get("caso");
  const [abertos, setAbertos] = useState<string[]>([]);

  // Link direto para um caso ("#/experiencia?caso=dam"): abre e rola até ele.
  useEffect(() => {
    if (!pedido || !PORID.has(pedido)) return;
    setAbertos((a) => (a.includes(pedido) ? a : [...a, pedido]));
    const t = setTimeout(() => document.getElementById(`caso-${pedido}`)?.scrollIntoView(), 80);
    return () => clearTimeout(t);
  }, [hash, pedido]);

  return (
    <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-24 md:px-8 md:pt-16">
      <TituloTela
        grande
        titulo="Experiência"
        achado="Os trabalhos de maior impacto: menos custo e ideias novas que viraram ferramenta."
        acao={
          <div className="flex gap-2">
            <Button asChild variant="secondary" size="lg">
              <a
                className="text-foreground no-underline"
                href={AUTOR.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn <ArrowUpRightIcon />
              </a>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <a
                className="text-foreground no-underline"
                href={AUTOR.github}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <ArrowUpRightIcon />
              </a>
            </Button>
          </div>
        }
      >
        <Explica titulo="Por que não há código destes casos?">
          <p>
            Estes projetos foram feitos para a empresa, então o código e os dados pertencem a ela. Aqui fica a
            descrição do problema, do que foi feito e do resultado, sem nomes de clientes nem informações
            internas.
          </p>
          <p>O código do Farol e do pipeline que ele monitora é aberto e está no GitHub.</p>
        </Explica>
      </TituloTela>

      {DESTAQUES.map((d) => (
        <section key={d.capitulo} className="mt-20" aria-label={d.capitulo}>
          <Surge>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{d.capitulo}</h2>
            <p className="mt-3 max-w-[60ch] text-lg">{d.intro}</p>
          </Surge>
          <div className="mt-8 flex flex-col gap-6">
            {d.itens.map((i, n) => (
              <CasoEmDestaque
                key={i.caso}
                destaque={i}
                invertido={n % 2 === 1}
                abertos={abertos}
                mudar={setAbertos}
              />
            ))}
          </div>
        </section>
      ))}

      <section className="mt-24 grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16" aria-labelledby="outros-titulo">
        <Surge>
          <h2 id="outros-titulo" className="text-3xl font-semibold tracking-tight">
            Outros projetos
          </h2>
          <p className="mt-3 max-w-[40ch] text-base">
            Migração, qualidade de dados e correções que mantiveram relatórios confiáveis.
          </p>
        </Surge>
        <Accordion type="multiple" value={abertos} onValueChange={setAbertos}>
          {OUTROS.map((c) => (
            <AccordionItem
              key={c.id}
              value={c.id}
              id={`caso-${c.id}`}
              className="scroll-mt-24 border-none odd:bg-ground rounded-lg px-5"
            >
              <AccordionTrigger className="text-lg leading-snug">{c.titulo}</AccordionTrigger>
              <AccordionContent>
                <p className="mb-4 max-w-[72ch] text-base leading-relaxed">{c.problema}</p>
                <Feito caso={c} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section
        className="mt-24 grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16"
        aria-labelledby="trajetoria-titulo"
      >
        <Surge>
          <h2 id="trajetoria-titulo" className="text-3xl font-semibold tracking-tight">
            Trajetória
          </h2>
        </Surge>
        <div className="flex flex-col gap-10">
          {CARGOS.map((c) => (
            <Surge key={c.cargo}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h3 className="text-xl font-semibold">{c.cargo}</h3>
                <p className="text-base text-muted-foreground">{c.periodo}</p>
              </div>
              {c.itens
                .filter((i) => !i.caso)
                .map((i) => (
                  <p key={i.texto} className="mt-2 text-base leading-relaxed">
                    {i.texto}
                  </p>
                ))}
              {c.ferramentas && (
                <p className="mt-2 text-base leading-relaxed">{c.ferramentas.replaceAll(" · ", ", ")}.</p>
              )}
            </Surge>
          ))}
          <Surge>
            <h3 className="text-xl font-semibold">Formação</h3>
            {FORMACAO.map((f) => (
              <p key={f} className="mt-2 text-base">
                {f}
              </p>
            ))}
          </Surge>
        </div>
      </section>
    </div>
  );
}
