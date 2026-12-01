import { useState } from "react";

import { TituloTela } from "../componentes";
import { AUTOR, CARGOS, CASOS, FORMACAO, type Caso, type Ganho } from "../conteudo/autor";
import { Explica } from "../glossario";
import { IconeExterno } from "../icones";

const ROTULO_GANHO: Record<Ganho, string> = {
  custo: "Custo",
  velocidade: "Velocidade",
  qualidade: "Qualidade",
  escala: "Escala",
};

function CasoLinha({ caso, aberto, alternar }: { caso: Caso; aberto: boolean; alternar: () => void }) {
  return (
    <article className="caso" id={`caso-${caso.id}`} aria-labelledby={`caso-${caso.id}-titulo`}>
      <div className="caso-cabeca">
        {caso.fase && <span className="selo caso-fase">{caso.fase}</span>}
        <h3 id={`caso-${caso.id}-titulo`}>
          <button
            type="button"
            className="caso-botao"
            aria-expanded={aberto}
            aria-controls={`caso-${caso.id}-corpo`}
            onClick={alternar}
          >
            <span>{caso.titulo}</span>
            <span className="caso-seta" aria-hidden="true">
              {aberto ? "−" : "+"}
            </span>
          </button>
        </h3>
        <p className="caso-resultado-curto">{caso.resultado}</p>
      </div>
      {aberto && (
        <div className="caso-corpo" id={`caso-${caso.id}-corpo`}>
          <p className="caso-problema">
            <strong>O desafio:</strong> {caso.problema}
          </p>
          <h4>O que eu fiz</h4>
          <ul>
            {caso.feito.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <ul className="caso-ferramentas" aria-label="Ferramentas">
            {caso.ferramentas.map((f) => (
              <li key={f} className="selo">
                {f}
              </li>
            ))}
          </ul>
          {caso.noFarol && (
            <a
              className="caso-farol"
              href={caso.noFarol.href}
              {...(caso.noFarol.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {caso.noFarol.texto} →
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default function Experiencia() {
  const [abertos, setAbertos] = useState<Set<string>>(() => new Set());

  function alternar(id: string) {
    setAbertos((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function verCaso(id: string) {
    setAbertos((atual) => new Set(atual).add(id));
    requestAnimationFrame(() =>
      document.getElementById(`caso-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <>
      <TituloTela
        titulo="Experiência"
        achado="Casos reais de engenharia de dados do meu trabalho, descritos sem informações internas. O Farol mostra as mesmas práticas funcionando com dados públicos."
        acao={
          <div className="controles">
            <a className="botao-secundario botao-link" href={AUTOR.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <IconeExterno />
            </a>
            <a className="botao-secundario botao-link" href={AUTOR.github} target="_blank" rel="noreferrer">
              GitHub <IconeExterno />
            </a>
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

      <section className="secao" aria-labelledby="resumo-titulo">
        <div className="secao-topo">
          <h2 id="resumo-titulo">Resumo</h2>
        </div>
        <div className="cv">
          {CARGOS.map((c) => (
            <div key={c.cargo} className="cv-cargo">
              <div className="cv-cargo-topo">
                <h3>{c.cargo}</h3>
                <span className="cv-periodo">{c.periodo}</span>
              </div>
              <ul className="cv-itens">
                {c.itens.map((i) => (
                  <li key={i.texto}>
                    <span>
                      {i.ganho && (
                        <span className={`selo cv-ganho cv-ganho-${i.ganho}`}>{ROTULO_GANHO[i.ganho]}</span>
                      )}
                      {i.texto}
                    </span>
                    {i.caso && (
                      <button type="button" className="cv-ver" onClick={() => verCaso(i.caso!)}>
                        ver caso →
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {c.ferramentas && <p className="cv-ferramentas">{c.ferramentas}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="secao" aria-labelledby="casos-titulo">
        <div className="secao-topo">
          <h2 id="casos-titulo">Casos em detalhe</h2>
          <p>{CASOS.length} casos · clique para abrir</p>
        </div>
        <div className="casos">
          {CASOS.map((c) => (
            <CasoLinha key={c.id} caso={c} aberto={abertos.has(c.id)} alternar={() => alternar(c.id)} />
          ))}
        </div>
      </section>

      <section className="secao" aria-labelledby="formacao-titulo">
        <div className="secao-topo">
          <h2 id="formacao-titulo">Formação</h2>
        </div>
        <ul className="formacao">
          {FORMACAO.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
