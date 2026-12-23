import { MotionConfig } from "motion/react";
import { MenuIcon } from "lucide-react";
import { Suspense, lazy, useEffect, useState, type ComponentType } from "react";

import SwitchButton from "@/components/kokonutui/switch-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import Inicio from "./pages/Inicio";
import Pergunte from "./pages/Pergunte";
import Projetos from "./pages/Projetos";
import { linkDoProjeto, useRota } from "./rota";
import { aplicar, useTema } from "./tema";

// As telas do Farol carregam só quando abertas: a primeira visita baixa menos.
const Catalogo = lazy(() => import("./pages/Catalogo"));
const Indicadores = lazy(() => import("./pages/Indicadores"));
const Linhagem = lazy(() => import("./pages/Linhagem"));
const Monitoramento = lazy(() => import("./pages/Monitoramento"));
const Qualidade = lazy(() => import("./pages/Qualidade"));

type Pagina = { titulo: string; farol?: true; componente: ComponentType };

const PAGINAS = {
  inicio: { titulo: "Início", componente: Inicio },
  projetos: { titulo: "Projetos", componente: Projetos },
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
  // "#/experiencia?caso=dam" abre o projeto.
  experiencia: "projetos",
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

const LINKS_DO_MENU: { href: string; titulo: string; chave?: Chave }[] = [
  { href: "#/inicio", titulo: "Início", chave: "inicio" },
  { href: "#/projetos", titulo: "Projetos", chave: "projetos" },
  { href: linkDoProjeto("trajetoria", null), titulo: "Trajetória" },
  { href: "#/pergunte", titulo: "Pergunte à IA", chave: "pergunte" },
  ...TELAS_DO_FAROL.map((c) => ({ href: `#/${c}`, titulo: PAGINAS[c].titulo, chave: c })),
];

const NO_TOPO = [
  { href: "#/projetos", titulo: "Projetos" },
  { href: linkDoProjeto("farol", null), titulo: "Farol ao vivo" },
  { href: linkDoProjeto("trajetoria", null), titulo: "Trajetória" },
  { href: "#/pergunte", titulo: "Pergunte à IA" },
];

/** Nome, quatro links e o tema. No celular os links vão para o menu. A tela inicial do computador tem o seu. */
function Topo({ pagina }: { pagina: Chave }) {
  const [menuAberto, setMenuAberto] = useState(false);
  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 items-center bg-noite px-5 text-white",
        pagina === "inicio" && "lg:hidden",
      )}
    >
      <a
        href="#/inicio"
        className="flex items-center gap-3 text-[17px] font-semibold text-white no-underline"
      >
        {pagina === "inicio" ? <span className="sr-only">Início</span> : "Diego Obara"}
      </a>
      <nav aria-label="Principal" className="ml-auto hidden gap-1 lg:flex">
        {NO_TOPO.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="rounded-md px-4 py-2.5 text-base text-white no-underline transition-colors hover:bg-white/10"
          >
            {l.titulo}
          </a>
        ))}
      </nav>
      <BotaoTema className="ml-auto lg:ml-3 border-white/20 bg-transparent text-white hover:bg-white/10" />
      <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="ml-2 text-white lg:hidden hover:bg-white/10 hover:text-white"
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

/** Navegação entre as telas do Farol. */
function BarraDoFarol({ pagina }: { pagina: Chave }) {
  const classe = (ativa: boolean) =>
    cn(
      "shrink-0 rounded-md px-4 py-2 text-[15px] text-foreground/75 no-underline transition-colors hover:bg-accent hover:text-foreground",
      ativa && "bg-background font-medium text-foreground hover:bg-background",
    );
  return (
    <div className="bg-ground">
      <div className="mx-auto max-w-[1360px] px-1 lg:px-8">
        <nav aria-label="Telas do Farol" className="flex flex-wrap gap-1 px-1 py-2.5 lg:-ml-4 lg:px-0">
          <a
            href={linkDoProjeto("farol", null)}
            aria-current={pagina === "projetos" ? "page" : undefined}
            className={classe(pagina === "projetos")}
          >
            Visão geral
          </a>
          {TELAS_DO_FAROL.map((c) => (
            <a
              key={c}
              href={`#/${c}`}
              aria-current={c === pagina ? "page" : undefined}
              className={classe(c === pagina)}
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
  const { caminho, parametros } = useRota();
  // "#/inicio?caso=dam" já foi o endereço dos projetos.
  const antigo = caminho === "inicio" && (parametros.has("caso") || parametros.has("filtro"));
  const pagina = antigo ? "projetos" : chaveDe(caminho);
  const { titulo, componente: Componente } = PAGINAS[pagina];
  const noFarol = "farol" in PAGINAS[pagina];
  const visaoGeral = pagina === "projetos" && parametros.get("caso") === "farol";

  useEffect(() => {
    document.title = pagina === "inicio" ? "Diego Obara · Engenheiro de Dados" : `${titulo} · Diego Obara`;
    window.scrollTo(0, 0);
  }, [pagina, titulo]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-background text-base">
        <Topo pagina={pagina} />
        {(noFarol || visaoGeral) && <BarraDoFarol pagina={pagina} />}
        <main>
          {noFarol ? (
            <div className="mx-auto max-w-[1360px] px-5 pt-9 pb-24 lg:px-8">
              <Suspense fallback={<p className="estado min-h-[60vh]">Carregando…</p>}>
                <Componente />
              </Suspense>
            </div>
          ) : (
            <Componente />
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
