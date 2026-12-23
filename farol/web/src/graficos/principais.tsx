import { Painel } from "../componentes";
import type { LinhaIndicadores } from "../tipos";
import GraficoLinhas from "./GraficoLinhas";

/** Juros x inflação e dólar: os dois gráficos que abrem o Farol e a tela Indicadores. */
export function GraficosPrincipais({ dados }: { dados: LinhaIndicadores[] }) {
  return (
    <div className="grade-2">
      <Painel
        titulo="Os juros estão acima da inflação?"
        descricao="Quando a linha da Selic fica acima da inflação, o dinheiro aplicado rende mais do que os preços sobem."
      >
        <GraficoLinhas
          unidade="%"
          series={[
            {
              nome: "Selic (% ao ano)",
              cor: "var(--chart-1)",
              pontos: dados.map((l) => ({ x: l.mes, y: l.selic_meta_media })),
            },
            {
              nome: "Inflação em 12 meses (%)",
              cor: "var(--chart-3)",
              pontos: dados.map((l) => ({ x: l.mes, y: l.ipca_acumulado_12m })),
            },
          ]}
        />
      </Painel>
      <Painel titulo="Quanto custa um dólar?" descricao="Média do mês da cotação de compra, em reais.">
        <GraficoLinhas
          series={[
            {
              nome: "Dólar (R$)",
              cor: "var(--chart-1)",
              pontos: dados.map((l) => ({ x: l.mes, y: l.dolar_compra_medio })),
            },
          ]}
        />
      </Painel>
    </div>
  );
}
