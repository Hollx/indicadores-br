import { MotionConfig } from "motion/react";
import { MenuIcon } from "lucide-react";
import { Suspense, lazy, useEffect, useState, type ComponentType } from "react";

import SwitchButton from "@/components/kokonutui/switch-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { useApi } from "./api";
import { Status, quando } from "./componentes";
import { Filtros, Perfil } from "./lateral";
import { MarcaFarol } from "./marca";
import Bancada from "./pages/Bancada";
import Pergunte from "./pages/Pergunte";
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
  inicio: { titulo: "Projetos", componente: Bancada },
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
  // "#/experiencia?caso=dam" abre o projeto na página inicial.
  experiencia: "inicio",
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

const LINKS_DO_MENU: { href: string; titulo: string; chave: Chave }[] = [
  { href: "#/inicio", titulo: "Projetos", chave: "inicio" },
  { href: "#/pergunte", titulo: "Pergunte à IA", chave: "pergunte" },
  ...TELAS_DO_FAROL.map((c) => ({ href: `#/${c}`, titulo: PAGINAS[c].titulo, chave: c })),
];

/** Celular: marca, tema e menu. */
function Topo({ pagina }: { pagina: Chave }) {
  const [menuAberto, setMenuAberto] = useState(false);
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center bg-noite px-5 text-white lg:hidden">
      <a
        href="#/inicio"
        className="flex items-center gap-3 text-[17px] font-semibold text-white no-underline"
      >
        <MarcaFarol />
        {pagina === "inicio" ? <span className="sr-only">Início</span> : "Diego Obara"}
      </a>
      <BotaoTema className="ml-auto border-white/20 bg-transparent text-white hover:bg-white/10" />
      <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="ml-2 text-white hover:bg-white/10 hover:text-white"
            aria-label="Abrir menu"
          >
            <MenuIcon className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent className="gap-0 overflow-y-auto p-6">
          <SheetTitle className="text-xl">Menu</SheetTitle>
          <SheetDescription className="sr-only">Páginas do site</SheetDescription>
          <nav aria-label="Menu" className="mt-6 flex flex-col">
            {LINKS_DO_MENU.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuAberto(false)}
                aria-current={l.chave === pagina ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-3 text-lg text-foreground no-underline",
                  l.chave === pagina && "bg-accent font-medium",
                )}
              >
                {l.titulo}
              </a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}

/** Computador: perfil, filtros e o Farol, sempre à vista em qualquer página. */
function Lateral({ pagina }: { pagina: Chave }) {
  const { parametros } = useRota();
  const naBancada = pagina === "inicio";
  const { dados } = useApi<PainelEtapas>("/etapas");
  const execucao = dados?.execucao_airflow;
  return (
    <aside
      aria-label="Perfil"
      className="sticky top-0 hidden h-svh flex-col gap-8 overflow-y-auto bg-noite p-6 text-white xl:p-7 [scrollbar-color:#ffffff55_transparent] [scrollbar-width:thin] lg:flex"
    >
      <div className="-mb-3 flex items-center justify-between">
        <a href="#/inicio" aria-label="Início">
          <MarcaFarol tamanho={36} />
        </a>
        <BotaoTema className="border-white/20 bg-transparent text-white hover:bg-white/10" />
      </div>
      <Perfil titulo={naBancada ? "h1" : "p"} />
      <Filtros
        filtro={naBancada ? parametros.get("filtro") : "nenhum"}
        caso={naBancada ? parametros.get("caso") : null}
      />
      <a
        href="#/execucoes"
        className="mt-auto block rounded-lg bg-white/10 p-4 text-white no-underline transition-colors hover:bg-white/18"
      >
        <span className="flex items-center justify-between gap-3 font-semibold">
          Farol ao vivo
          {execucao && <Status situacao={execucao.situacao} />}
        </span>
        <span className="mt-1 block text-[15px] leading-snug">
          {execucao
            ? `Última execução ${quando(execucao.inicio ?? execucao.agendada_para)}`
            : "Pipeline com dados públicos, todo dia"}
        </span>
      </a>
    </aside>
  );
}

/** Navegação entre as telas do Farol. */
function BarraDoFarol({ pagina }: { pagina: Chave }) {
  return (
    <div className="bg-ground">
      <div className="px-1 lg:px-10">
        <nav aria-label="Telas do Farol" className="flex flex-wrap gap-1 px-1 py-2.5 lg:-ml-4 lg:px-0">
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
      </div>
    </div>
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
      <div className="min-h-svh bg-background text-base lg:grid lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)]">
        <Topo pagina={pagina} />
        <Lateral pagina={pagina} />
        <div className="min-w-0">
          {noFarol && <BarraDoFarol pagina={pagina} />}
          <main>
            {noFarol ? (
              <div className="max-w-[1360px] px-5 pt-9 pb-24 lg:px-10">
                <Suspense fallback={<p className="estado min-h-[60vh]">Carregando…</p>}>
                  <Componente />
                </Suspense>
              </div>
            ) : (
              <Componente />
            )}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
