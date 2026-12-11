import os

from langchain_ollama import ChatOllama


def get_llm():
    provider = os.getenv("LLM_PROVIDER", "ollama")

    if provider == "ollama":
        return ChatOllama(
            model=os.getenv("OLLAMA_MODEL", "qwen3:8b"),
            temperature=0,
            reasoning=False,
        )

    raise ValueError(f"Unknown LLM_PROVIDER: {provider}")