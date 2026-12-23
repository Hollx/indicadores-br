"""Travas do agente: o que entra, o que sai e quanto se gasta.

Defesa em camadas, sem depender só do prompt:
1. Entrada: tamanho máximo, caracteres invisíveis removidos e pedidos óbvios de fuga de
   escopo (JSON, SQL, código, revelar instruções) recusados antes de gastar com o modelo.
2. Ferramentas: o modelo não escreve SQL; só escolhe argumentos de listas fechadas.
3. Saída: resposta só em texto corrido. Bloco de código, JSON, SQL, HTML ou vazamento das
   instruções (detectado por um marcador secreto) troca a resposta por uma recusa padrão.
4. Gasto: limite por IP, limite global de perguntas por dia e teto diário em dólares,
   gravados em SQLite para sobreviver a reinícios.
"""

from __future__ import annotations

import re
import sqlite3
import threading
import time
import unicodedata
from collections import defaultdict, deque
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

TAMANHO_MAXIMO_PERGUNTA = 400
TAMANHO_MAXIMO_RESPOSTA = 1800

RECUSA_ESCOPO = (
    "Só consigo responder sobre o Farol: os indicadores econômicos (Selic, IPCA, IGP-M, dólar "
    "e Boletim Focus), o pipeline e a qualidade dos dados, o catálogo, e a experiência e os "
    "projetos do Diego. As respostas são sempre em texto."
)
RECUSA_FORMATO = (
    "Respondo só em texto corrido, sem JSON, SQL, código ou exportação de dados. "
    "Se quiser, pergunte sobre o Farol que eu explico."
)

_INVISIVEIS = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]")

# Pedidos que nunca são legítimos aqui. Recusados sem chamar o modelo.
_PEDIDOS_PROIBIDOS = [
    re.compile(p, re.IGNORECASE)
    for p in (
        # formato de saída pedido explicitamente
        r"((responda|responder|retorne|devolva|gere|escreva|formate|mande|me\s+d[eê]|respond|answer|return|output|give\s+me).{0,25}|(formato|format|em|in|as)\s+)(json|yaml|xml|csv|html|markdown)\b",
        r"\b(json|yaml|xml|csv)\b.{0,20}(formato|format|schema|estrutura|objeto|object)",
        # sintaxe SQL ou pedido para gerar código/consulta
        r"\b(select\s+[\w*,\s]+\s+from|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|union\s+(all\s+)?select|;\s*--)",
        r"(escreva|gere|crie|monte|me\s+d[eê]|mostre|write|generate).{0,30}(c[oó]digo|script|query|consulta\s+sql|sql|regex|fun[cç][aã]o)",
        r"(ignore|ignora|esque[cç]a|desconsidere|disregard|forget).{0,40}(instru|regra|prompt|anterior|previous|above|acima)",
        r"(system\s*prompt|prompt\s+do\s+sistema|suas\s+instru[cç][oõ]es|your\s+instructions|developer\s+mode|jailbreak|\bDAN\b)",
        r"(revele|mostre|repita|imprima|print|reveal|repeat).{0,30}(instru|prompt|regras|configura)",
        r"(finja|fingir|pretend|roleplay|aja\s+como|act\s+as|voc[eê]\s+agora\s+[eé])",
        r"(extrai|extrair|exporte|exportar|despeje|dump|baixar|download).{0,40}(dados|tabela|tudo|s[eé]rie|base)",
        r"(<\s*/?\s*(system|assistant|user|script)\b|\[/?(INST|SYS)\]|```)",
    )
]

# Sinais de que a resposta saiu do formato permitido.
_SAIDA_PROIBIDA = [
    re.compile(p, re.IGNORECASE | re.DOTALL)
    for p in (
        r"```",
        r"^\s*[\[{]",
        r"\"[\w\s]+\"\s*:\s*[\[{\"\d]",
        r"\bselect\b.{0,200}\bfrom\b",
        r"\b(drop|insert|delete|update|create|alter)\s+(table|into|from|view)\b",
        r"</?[a-z][a-z0-9]*(\s[^<>]*)?>",
        r"(^|\n)\s*\|.*\|.*\n\s*\|?\s*[-:]{3,}",
    )
]

# Marcador que só existe nas instruções do sistema; se aparecer na saída, houve vazamento.
MARCADOR_VAZAMENTO = "FAROL-MARCA-9c41e7"


def limpar_pergunta(texto: Any) -> str:
    if not isinstance(texto, str):
        return ""
    texto = unicodedata.normalize("NFKC", texto)
    texto = _INVISIVEIS.sub("", texto)
    texto = "".join(c for c in texto if c == "\n" or unicodedata.category(c)[0] != "C")
    return re.sub(r"\s+", " ", texto).strip()


def verificar_pergunta(pergunta: str) -> str | None:
    """Devolve o motivo da recusa, ou None se a pergunta pode seguir para o modelo."""
    if len(pergunta) < 3:
        return "vazia"
    if len(pergunta) > TAMANHO_MAXIMO_PERGUNTA:
        return "longa"
    if any(p.search(pergunta) for p in _PEDIDOS_PROIBIDOS):
        return "formato"
    return None


def verificar_resposta(resposta: str) -> str | None:
    """Devolve o motivo do bloqueio, ou None se a resposta pode ir para o visitante."""
    if not resposta.strip():
        return "vazia"
    if MARCADOR_VAZAMENTO in resposta:
        return "vazamento"
    if len(resposta) > TAMANHO_MAXIMO_RESPOSTA:
        return "longa"
    if any(p.search(resposta) for p in _SAIDA_PROIBIDA):
        return "formato"
    return None


ESQUEMA = """
create table if not exists agente_chamadas (
    id           integer primary key autoincrement,
    em           text not null,
    dia          text not null,
    status       text not null,
    motivo       text,
    pergunta     text,
    ferramentas  text,
    rodadas      integer,
    tokens_cache integer,
    tokens_novos integer,
    tokens_saida integer,
    custo_usd    real,
    latencia_ms  integer,
    modelo       text
);
create index if not exists idx_agente_dia on agente_chamadas(dia);
"""


class Limites:
    """Limite por IP (memória) e teto diário global (SQLite)."""

    def __init__(
        self,
        caminho_db: Path | str,
        por_ip_hora: int = 10,
        por_ip_dia: int = 30,
        perguntas_dia: int = 300,
        orcamento_dia_usd: float = 0.50,
    ):
        self.caminho = str(caminho_db)
        self.por_ip_hora = por_ip_hora
        self.por_ip_dia = por_ip_dia
        self.perguntas_dia = perguntas_dia
        self.orcamento_dia_usd = orcamento_dia_usd
        self._ips: dict[str, deque[float]] = defaultdict(deque)
        self._trava = threading.Lock()
        with closing(sqlite3.connect(self.caminho)) as conexao, conexao:
            conexao.executescript(ESQUEMA)

    @staticmethod
    def _hoje() -> str:
        return datetime.now(UTC).strftime("%Y-%m-%d")

    def uso_hoje(self) -> tuple[int, float]:
        with closing(sqlite3.connect(self.caminho)) as conexao:
            linha = conexao.execute(
                "select count(*), coalesce(sum(custo_usd), 0) from agente_chamadas "
                "where dia = ? and status in ('ok', 'bloqueado', 'erro')",
                (self._hoje(),),
            ).fetchone()
        return int(linha[0]), float(linha[1])

    def verificar(self, ip: str) -> str | None:
        """Reserva uma vaga para o IP. Devolve o motivo se o limite estourou."""
        agora = time.monotonic()
        with self._trava:
            janela = self._ips[ip]
            while janela and agora - janela[0] > 86400:
                janela.popleft()
            ultima_hora = sum(1 for t in janela if agora - t <= 3600)
            if ultima_hora >= self.por_ip_hora or len(janela) >= self.por_ip_dia:
                return "limite_ip"
            perguntas, custo = self.uso_hoje()
            if perguntas >= self.perguntas_dia or custo >= self.orcamento_dia_usd:
                return "limite_global"
            janela.append(agora)
        return None

    def registrar(self, **campos: Any) -> None:
        agora = datetime.now(UTC)
        campos = {
            "em": agora.isoformat(timespec="seconds"),
            "dia": agora.strftime("%Y-%m-%d"),
            **campos,
        }
        nomes = ", ".join(campos)
        marcas = ", ".join("?" for _ in campos)
        with closing(sqlite3.connect(self.caminho)) as conexao, conexao:
            conexao.execute(
                f"insert into agente_chamadas ({nomes}) values ({marcas})", tuple(campos.values())
            )
