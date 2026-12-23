"""Cliente mínimo da API da DeepSeek (formato Chat Completions), via httpx.

Usa o endpoint /beta para ter "strict" nas ferramentas: o modelo só consegue chamar uma
ferramenta com argumentos que batem exatamente com o schema.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Any, Protocol

import httpx

URL_PADRAO = "https://api.deepseek.com/beta"
MODELO_PADRAO = "deepseek-flash"

# US$ por 1M de tokens no horário de pico (o mais caro), para o teto de gasto nunca subestimar.
PRECOS = {
    "deepseek-flash": {"cache_hit": 0.006, "cache_miss": 0.30, "saida": 1.20},
    "deepseek-v4-pro": {"cache_hit": 0.044, "cache_miss": 1.32, "saida": 3.96},
}


class LLMIndisponivel(RuntimeError):
    """Chave ausente, timeout ou erro da API."""


@dataclass
class Uso:
    cache_hit: int = 0
    cache_miss: int = 0
    saida: int = 0

    def somar(self, bruto: dict[str, Any] | None) -> None:
        bruto = bruto or {}
        hit = int(bruto.get("prompt_cache_hit_tokens") or 0)
        miss = bruto.get("prompt_cache_miss_tokens")
        if miss is None:
            miss = max(int(bruto.get("prompt_tokens") or 0) - hit, 0)
        self.cache_hit += hit
        self.cache_miss += int(miss)
        self.saida += int(bruto.get("completion_tokens") or 0)

    def custo_usd(self, modelo: str) -> float:
        preco = PRECOS.get(modelo, PRECOS["deepseek-v4-pro"])
        return (
            self.cache_hit * preco["cache_hit"]
            + self.cache_miss * preco["cache_miss"]
            + self.saida * preco["saida"]
        ) / 1_000_000


@dataclass
class Resposta:
    mensagem: dict[str, Any]
    uso: dict[str, Any] = field(default_factory=dict)


class ClienteLLM(Protocol):
    modelo: str

    def conversar(
        self, mensagens: list[dict[str, Any]], ferramentas: list[dict[str, Any]], max_tokens: int
    ) -> Resposta: ...


class ClienteDeepSeek:
    def __init__(
        self,
        chave: str | None,
        modelo: str = MODELO_PADRAO,
        url: str = URL_PADRAO,
        timeout_s: float = 30.0,
    ):
        self.chave = chave
        self.modelo = modelo
        self.url = url.rstrip("/")
        self.timeout_s = timeout_s

    def _enviar(self, corpo: dict[str, Any], final: bool = False) -> httpx.Response | None:
        try:
            return httpx.post(
                f"{self.url}/chat/completions",
                json=corpo,
                headers={"Authorization": f"Bearer {self.chave}"},
                timeout=self.timeout_s,
            )
        except httpx.TransportError:
            if final:
                raise
            return None

    def conversar(
        self, mensagens: list[dict[str, Any]], ferramentas: list[dict[str, Any]], max_tokens: int
    ) -> Resposta:
        if not self.chave:
            raise LLMIndisponivel("DEEPSEEK_API_KEY não configurada")
        corpo: dict[str, Any] = {
            "model": self.modelo,
            "messages": mensagens,
            "max_tokens": max_tokens,
            "temperature": 0.2,
            "thinking": {"type": "disabled"},
        }
        if ferramentas:
            corpo["tools"] = ferramentas
        try:
            resposta = self._enviar(corpo)
            if resposta is None or resposta.status_code in (429, 500, 502, 503, 504):
                time.sleep(1)  # falha passageira: uma nova tentativa, e só uma
                resposta = self._enviar(corpo, final=True)
            resposta.raise_for_status()
            dados = resposta.json()
            return Resposta(mensagem=dados["choices"][0]["message"], uso=dados.get("usage") or {})
        except (httpx.HTTPError, KeyError, IndexError, ValueError) as erro:
            # Não repassa o corpo do erro: pode ecoar parte da requisição.
            raise LLMIndisponivel(f"falha ao chamar o modelo: {type(erro).__name__}") from erro
