"""Ferramentas do agente. O modelo nunca escreve SQL: ele escolhe uma ferramenta e argumentos
de uma lista fechada (enums), e o código roda consultas fixas que já existem na API.

Isso elimina SQL injection por desenho e limita o que pode sair: no máximo LIMITE_LINHAS
linhas por chamada, sempre agregadas ou recortadas por período.
"""

from __future__ import annotations

import re
from collections.abc import Callable
from datetime import UTC, datetime
from statistics import mean
from typing import Any

from ..dados import INDICADORES_FOCUS, DadosIndisponiveis, FonteGold

LIMITE_LINHAS = 24

COLUNAS = {
    "selic": ("selic_meta_media", "Selic meta, média do mês, % a.a."),
    "dolar": ("dolar_compra_medio", "Dólar comercial (compra), média do mês, R$/US$"),
    "ipca": ("ipca_mensal", "IPCA, variação no mês, %"),
    "igpm": ("igpm_mensal", "IGP-M, variação no mês, %"),
    "ipca_12m": ("ipca_acumulado_12m", "IPCA acumulado em 12 meses, %"),
}

# Lugares do site que o assistente pode indicar. Links saem só daqui, nunca do texto do modelo.
PAGINAS_SITE = {
    "inicio": ("Farol ao vivo e lista de projetos", "#/inicio"),
    "experiencia": ("Trajetória e formação do Diego", "#/experiencia"),
    "indicadores": ("Indicadores econômicos", "#/indicadores"),
    "execucoes": ("Execuções do pipeline", "#/execucoes"),
    "qualidade": ("Qualidade dos dados", "#/qualidade"),
    "catalogo": ("Catálogo de dados", "#/catalogo"),
    "linhagem": ("Linhagem dos dados", "#/linhagem"),
    "linkedin": ("LinkedIn do Diego", "https://www.linkedin.com/in/diego-obara-8988181a6"),
    "github": ("Código do Farol no GitHub", "https://github.com/Hollx/indicadores-br"),
}


def destinos_do_site(casos: list[dict[str, Any]]) -> dict[str, tuple[str, str]]:
    destinos = dict(PAGINAS_SITE)
    for caso in casos:
        destinos[f"caso:{caso['id']}"] = (caso["titulo"], f"#/experiencia?caso={caso['id']}")
    return destinos


_MES = re.compile(r"^(19|20)\d{2}-(0[1-9]|1[0-2])$")


def _estrito(nome: str, descricao: str, propriedades: dict[str, Any]) -> dict[str, Any]:
    return {
        "type": "function",
        "function": {
            "name": nome,
            "description": descricao,
            "strict": True,
            "parameters": {
                "type": "object",
                "properties": propriedades,
                "required": list(propriedades),
                "additionalProperties": False,
            },
        },
    }


def esquemas(tabelas: list[str], destinos: list[str]) -> list[dict[str, Any]]:
    """Schemas das ferramentas. Ordem e conteúdo estáveis para o cache de prefixo funcionar."""
    return [
        _estrito(
            "consultar_indicadores",
            "Série mensal de um indicador econômico da camada gold do Farol, num período. "
            "Use agregacao='resumo' para mínimo, máximo, média, primeiro e último valor; "
            "'anual' para médias por ano; 'mensal' só para períodos de até 24 meses.",
            {
                "indicador": {"type": "string", "enum": list(COLUNAS)},
                "inicio": {"type": "string", "description": "Mês inicial, formato AAAA-MM."},
                "fim": {"type": "string", "description": "Mês final, formato AAAA-MM."},
                "agregacao": {"type": "string", "enum": ["resumo", "anual", "mensal"]},
            },
        ),
        _estrito(
            "consultar_focus",
            "Quanto o mercado (Boletim Focus) errou ao prever IPCA ou IGP-M, por horizonte de "
            "0 a 12 meses: erro médio, erro absoluto médio e % de meses dentro do intervalo.",
            {"indicador": {"type": "string", "enum": list(INDICADORES_FOCUS)}},
        ),
        _estrito(
            "situacao_pipeline",
            "Situação do pipeline: últimas execuções do Airflow (estado, início, duração) e "
            "frescor das fontes de dados.",
            {},
        ),
        _estrito(
            "consultar_catalogo",
            "Descrição, colunas, dono e testes de qualidade de uma tabela do catálogo do Farol.",
            {"tabela": {"type": "string", "enum": tabelas}},
        ),
        _estrito(
            "indicar_no_site",
            "Mostra ao visitante um link para onde o assunto pode ser visto no site: uma página "
            "do Farol, um caso da experiência do Diego (caso:<id>), o LinkedIn ou o GitHub. "
            "Chame sempre que a resposta falar de um caso, de uma página ou do perfil do Diego.",
            {"destino": {"type": "string", "enum": destinos}},
        ),
    ]


class ErroFerramenta(ValueError):
    """Argumento inválido; a mensagem volta para o modelo."""


def _mes(texto: Any, campo: str) -> str:
    if not isinstance(texto, str) or not _MES.match(texto):
        raise ErroFerramenta(f"{campo} deve estar no formato AAAA-MM")
    return texto


def _chave_mes(valor: Any) -> str:
    return str(valor)[:7]


def _arredondar(valor: Any) -> Any:
    return round(valor, 4) if isinstance(valor, float) else valor


def consultar_indicadores(gold: FonteGold, args: dict[str, Any]) -> dict[str, Any]:
    indicador = args.get("indicador")
    if indicador not in COLUNAS:
        raise ErroFerramenta(f"indicador deve ser um de {list(COLUNAS)}")
    inicio, fim = _mes(args.get("inicio"), "inicio"), _mes(args.get("fim"), "fim")
    if inicio > fim:
        inicio, fim = fim, inicio
    agregacao = args.get("agregacao")
    coluna, rotulo = COLUNAS[indicador]

    serie = [
        (_chave_mes(linha["mes"]), linha.get(coluna))
        for linha in gold.indicadores()
        if inicio <= _chave_mes(linha["mes"]) <= fim and linha.get(coluna) is not None
    ]
    base = {"indicador": rotulo, "periodo": f"{inicio} a {fim}", "meses_com_dado": len(serie)}
    if not serie:
        disponiveis = [_chave_mes(linha["mes"]) for linha in gold.indicadores()]
        intervalo = f"{disponiveis[0]} a {disponiveis[-1]}" if disponiveis else "nenhum"
        return {**base, "aviso": f"sem dados no período; a série disponível vai de {intervalo}"}

    if agregacao == "resumo":
        minimo = min(serie, key=lambda par: par[1])
        maximo = max(serie, key=lambda par: par[1])
        return {
            **base,
            "primeiro": {"mes": serie[0][0], "valor": _arredondar(serie[0][1])},
            "ultimo": {"mes": serie[-1][0], "valor": _arredondar(serie[-1][1])},
            "minimo": {"mes": minimo[0], "valor": _arredondar(minimo[1])},
            "maximo": {"mes": maximo[0], "valor": _arredondar(maximo[1])},
            "media": _arredondar(mean(valor for _, valor in serie)),
        }
    if agregacao == "anual":
        anos: dict[str, list[float]] = {}
        for mes, valor in serie:
            anos.setdefault(mes[:4], []).append(valor)
        linhas = [
            {"ano": ano, "media": _arredondar(mean(valores)), "meses": len(valores)}
            for ano, valores in sorted(anos.items())
        ]
        return {**base, "anos": linhas[-LIMITE_LINHAS:]}
    if agregacao == "mensal":
        if len(serie) > LIMITE_LINHAS:
            raise ErroFerramenta(
                f"período com {len(serie)} meses; para mais de {LIMITE_LINHAS} "
                "use 'anual' ou 'resumo'"
            )
        return {**base, "meses": [{"mes": m, "valor": _arredondar(v)} for m, v in serie]}
    raise ErroFerramenta("agregacao deve ser resumo, anual ou mensal")


def consultar_focus(gold: FonteGold, args: dict[str, Any]) -> dict[str, Any]:
    indicador = args.get("indicador")
    if indicador not in INDICADORES_FOCUS:
        raise ErroFerramenta(f"indicador deve ser um de {list(INDICADORES_FOCUS)}")
    linhas = gold.erro_por_horizonte(indicador)
    return {
        "indicador": indicador,
        "explicacao": (
            "erro = esperado - realizado, em pontos percentuais; horizonte = meses de antecedência"
        ),
        "por_horizonte": [{k: _arredondar(v) for k, v in linha.items()} for linha in linhas][:13],
    }


def consultar_catalogo(catalogo: list[dict[str, Any]], args: dict[str, Any]) -> dict[str, Any]:
    nome = args.get("tabela")
    for recurso in catalogo:
        if recurso.get("nome") == nome:
            campos = ("nome", "camada", "tipo", "descricao", "dono", "colunas", "testes")
            resultado = {k: recurso.get(k) for k in campos if recurso.get(k) is not None}
            if isinstance(resultado.get("colunas"), list):
                resultado["colunas"] = resultado["colunas"][:30]
            if isinstance(resultado.get("testes"), list):
                resultado["testes"] = [
                    {"tipo": t.get("tipo"), "coluna": t.get("coluna")}
                    for t in resultado["testes"][:30]
                ]
            return resultado
    raise ErroFerramenta("tabela não encontrada no catálogo")


class Ferramentas:
    """Executa as ferramentas com as dependências da API (trocáveis nos testes)."""

    def __init__(
        self,
        gold: FonteGold,
        catalogo: Callable[[], list[dict[str, Any]]],
        pipeline: Callable[[], dict[str, Any]],
        casos: list[dict[str, Any]] | None = None,
    ):
        self.destinos = destinos_do_site(casos or [])
        self.gold = gold
        self._catalogo = catalogo
        self._pipeline = pipeline

    def nomes_tabelas(self) -> list[str]:
        try:
            return sorted({r["nome"] for r in self._catalogo() if r.get("nome")})
        except Exception:  # noqa: BLE001 - sem manifest, a ferramenta de catálogo fica vazia
            return []

    def esquemas(self) -> list[dict[str, Any]]:
        return esquemas(self.nomes_tabelas() or ["indisponivel"], list(self.destinos))

    def executar(self, nome: str, args: dict[str, Any]) -> dict[str, Any]:
        try:
            if nome == "consultar_indicadores":
                return consultar_indicadores(self.gold, args)
            if nome == "consultar_focus":
                return consultar_focus(self.gold, args)
            if nome == "consultar_catalogo":
                return consultar_catalogo(self._catalogo(), args)
            if nome == "indicar_no_site":
                destino = args.get("destino")
                if destino not in self.destinos:
                    raise ErroFerramenta("destino desconhecido")
                titulo, href = self.destinos[destino]
                return {"link": {"titulo": titulo, "href": href}}
            if nome == "situacao_pipeline":
                return {
                    "consultado_em": datetime.now(UTC).isoformat(timespec="minutes"),
                    **self._pipeline(),
                }
            raise ErroFerramenta(f"ferramenta desconhecida: {nome}")
        except ErroFerramenta as erro:
            return {"erro": str(erro)}
        except DadosIndisponiveis:
            return {"erro": "dados indisponíveis no momento"}
