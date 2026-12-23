import { Assistente } from "../assistente";
import { TituloTela } from "../componentes";

const SUGESTOES = [
  "Que projetos de redução de custo o Diego fez?",
  "Ele já trabalhou com IA em produção?",
  "Como ele garante que uma migração não perde dado?",
  "Com quais ferramentas ele trabalha?",
  "O pipeline do Farol rodou hoje?",
  "Qual foi a Selic média em 2024?",
];

export default function Pergunte() {
  return (
    <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-24 md:px-8 md:pt-16">
      <TituloTela
        grande
        titulo="Pergunte à IA"
        achado="Pergunte sobre a minha experiência, os projetos, as ferramentas ou os dados do Farol. A resposta mostra em que página do site ver mais."
      />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Conversa" className="min-w-0 rounded-xl bg-ground p-5 md:p-8">
          <Assistente sugestoes={SUGESTOES} />
        </section>
        <section aria-labelledby="como-titulo" className="text-base leading-relaxed">
          <h2 id="como-titulo" className="text-2xl font-semibold tracking-tight">
            Como funciona
          </h2>
          <p className="mt-4">
            Os números vêm de consultas prontas aos dados do Farol. A IA escolhe a consulta e escreve a
            resposta, mas não escreve SQL: o valor sai sempre do banco.
          </p>
          <p className="mt-4">
            Ela só fala do que está neste site e só responde em texto. Uma suíte de avaliação testa as
            respostas e as tentativas de burlar as regras a cada mudança no assistente.
          </p>
          <p className="mt-4 text-muted-foreground">
            Cada pergunta é independente, com limite de uso por pessoa e por dia. O modelo é o DeepSeek, e as
            perguntas ficam registradas para avaliar a qualidade.
          </p>
        </section>
      </div>
    </div>
  );
}
