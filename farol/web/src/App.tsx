import { MotionConfig } from "motion/react";
import { MenuIcon } from "lucide-react";
import { Suspense, lazy, useEffect, useState, type ComponentType } from "react";

import SwitchButton from "@/components/kokonutui/switch-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { useApi } from "./api";
import { Status, quando } from "./componentes";
import { AUTOR, REPOSITORIO } from "./conteudo/autor";
import { MarcaFarol } from "./marca";
import Experiencia from "./pages/Experiencia";
import Pergunte from "./pages/Pergunte";
import VisaoGeral from "./pages/VisaoGeral";
import { useRota } from "./rota";
import { aplicar, useTema } from "./tema";
import type { PainelEtapas } from "./tipos";

// As telas do Farol carregam só quando abertas: a primeira visita baixa menos.
const Catalogo = lazy(() => import("./pages/Catalogo"));
const Indicadores = lazy(() => import("./pages/Indicadores"));
const Linhagem = lazy(() => import("./pages/Linhagem"));
const Monitoramento = lazy(() => import("./pages/Monitoramento"));
const Qualidade = lazy(() => import("./pages/Qualidade"));

type Pagina = { titulo: string; farol?: true; componente: ComponentType };

const PAGINAS = {
  inicio: { titulo: "Início", componente: VisaoGeral },
  experiencia: { titulo: "Experiência", componente: Experiencia },
  pergunte: { titulo: "Pergunte", componente: Pergunte },
  indicadores: { titulo: "Indicadores", farol: true, componente: Indicadores },
  execucoes: { titulo: "Execuções", farol: true, componente: Monitoramento },
  qualidade: { titulo: "Qualidade", farol: true, componente: Qualidade },
  catalogo: { titulo: "Catálogo", farol: true, componente: Catalogo },
  linhagem: { titulo: "Linhagem", farol: true, componente: Linhagem },
} satisfies Record<string, Pagina>;

type Chave = keyof typeof PAGINAS;

// Endereços antigos continuam funcionando.
const APELIDOS: Record<string, Chave> = {
  painel: "inicio",
  monitoramento: "execucoes",
  governanca: "catalogo",
};

const TELAS_DO_FAROL = (Object.keys(PAGINAS) as Chave[]).filter((c) => "farol" in PAGINAS[c]);

function chaveDe(caminho: string): Chave {
  if (Object.hasOwn(PAGINAS, caminho)) return caminho as Chave;
  return Object.hasOwn(APELIDOS, caminho) ? APELIDOS[caminho] : "inicio";
}

function BotaoTema({ className }: { className?: string }) {
  const { efetivo } = useTema();
  return (
    <SwitchButton
      aria-label="Tema escuro"
      title="Trocar o tema"
      size="lg"
      showLabel={false}
      className={className}
      theme={efetivo === "escuro" ? "dark" : "light"}
      onThemeChange={(t) => aplicar(t === "dark" ? "escuro" : "claro")}
    />
  );
}

function Topo({ pagina }: { pagina: Chave }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const noFarol = "farol" in PAGINAS[pagina];
  const principais = [
    { href: "#/experiencia", titulo: "Experiência", ativo: pagina === "experiencia" },
    { href: "#/pergunte", titulo: "Pergunte à IA", ativo: pagina === "pergunte" },
    { href: "#/indicadores", titulo: "Farol ao vivo", ativo: noFarol },
  ];
  useEffect(() => setMenuAberto(false), [pagina]);

  return (
    <header className="sticky top-0 z-40 bg-noite text-white">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-8 px-5 md:px-8">
        <a
          href="#/inicio"
          className="flex items-center gap-3 text-[17px] font-semibold text-white no-underline"
        >
          <MarcaFarol />
          Diego Obara
        </a>
        <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 md:flex">
          {principais.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={l.ativo ? "page" : undefined}
              className={cn(
                "rounded-md px-4 py-2.5 text-[15px] text-white/80 no-underline transition-colors hover:bg-white/10 hover:text-white",
                l.ativo && "bg-white/12 text-white",
              )}
            >
              {l.titulo}
            </a>
          ))}
        </nav>
        <BotaoTema className="ml-auto border-white/20 bg-transparent text-white hover:bg-white/10 md:ml-0" />
        <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-white hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Abrir menu"
            >
              <MenuIcon className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent className="gap-0 p-6">
            <SheetTitle className="text-xl">Menu</SheetTitle>
            <SheetDescription className="sr-only">Páginas do site</SheetDescription>
            <nav aria-label="Menu" className="mt-6 flex flex-col">
              {(Object.keys(PAGINAS) as Chave[]).map((c) => (
                <a
                  key={c}
                  href={`#/${c}`}
                  onClick={() => setMenuAberto(false)}
                  aria-current={c === pagina ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-3 text-lg text-foreground no-underline",
                    c === pagina && "bg-accent font-medium",
                  )}
                >
                  {PAGINAS[c].titulo}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

/** Navegação das telas do Farol, com o estado da última execução à direita. */
function BarraDoFarol({ pagina }: { pagina: Chave }) {
  const { dados } = useApi<PainelEtapas>("/etapas");
  const execucao = dados?.execucao_airflow;
  return (
    <div className="bg-ground">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 md:px-8">
        <nav aria-label="Telas do Farol" className="flex flex-wrap gap-1 px-1 py-2.5 md:-ml-4 md:px-0">
          {TELAS_DO_FAROL.map((c) => (
            <a
              key={c}
              href={`#/${c}`}
              aria-current={c === pagina ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-md px-4 py-2 text-[15px] text-foreground/75 no-underline transition-colors hover:bg-accent hover:text-foreground",
                c === pagina && "bg-background font-medium text-foreground hover:bg-background",
              )}
            >
              {PAGINAS[c].titulo}
            </a>
          ))}
        </nav>
        {execucao && (
          <span className="hidden items-center gap-3 text-sm whitespace-nowrap text-muted-foreground lg:flex">
            Última execução: {quando(execucao.inicio ?? execucao.agendada_para)}
            <Status situacao={execucao.situacao} />
          </span>
        )}
      </div>
    </div>
  );
}

function Rodape() {
  const link = "text-white/85 no-underline transition-colors hover:text-white hover:underline";
  return (
    <footer className="bg-noite text-white">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <div>
          <p className="text-2xl font-semibold">{AUTOR.nome}</p>
          <p className="mt-2 max-w-[44ch] text-base text-white/75">
            Engenheiro de Dados. O Farol é meu projeto aberto, com dados públicos do Banco Central (SGS e
            Boletim Focus).
          </p>
        </div>
        <nav aria-label="Contato" className="flex flex-col gap-3 text-base">
          <a className={link} href={AUTOR.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className={link} href={AUTOR.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className={link} href={REPOSITORIO} target="_blank" rel="noreferrer">
            Código do Farol
          </a>
        </nav>
        <nav aria-label="Site" className="flex flex-col gap-3 text-base">
          <a className={link} href="#/experiencia">
            Experiência
          </a>
          <a className={link} href="#/pergunte">
            Pergunte à IA
          </a>
          <a className={link} href="#/execucoes">
            Execuções do pipeline
          </a>
        </nav>
        <p className="text-sm text-white/65 md:col-span-3">
          Foto do farol:{" "}
          <a
            className="text-white/80"
            href="https://unsplash.com/photos/Pn6iimgM-wo"
            target="_blank"
            rel="noreferrer"
          >
            Joshua Hibbert, Unsplash
          </a>{" "}
          (editada).
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const { caminho } = useRota();
  const pagina = chaveDe(caminho);
  const { titulo, componente: Componente } = PAGINAS[pagina];
  const noFarol = "farol" in PAGINAS[pagina];

  useEffect(() => {
    document.title = pagina === "inicio" ? "Diego Obara · Engenheiro de Dados" : `${titulo} · Diego Obara`;
    window.scrollTo(0, 0);
  }, [pagina, titulo]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-svh flex-col bg-background text-base">
        <Topo pagina={pagina} />
        {noFarol && <BarraDoFarol pagina={pagina} />}
        <main className="flex-1">
          {noFarol ? (
            <div className="mx-auto max-w-[1360px] px-5 pt-10 pb-24 md:px-8">
              <Suspense fallback={<p className="estado min-h-[60vh]">Carregando…</p>}>
                <Componente />
              </Suspense>
            </div>
          ) : (
            <Componente />
          )}
        </main>
        <Rodape />
      </div>
    </MotionConfig>
  );
}
