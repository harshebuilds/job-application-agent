import os

from dotenv import load_dotenv
from langchain_core.exceptions import OutputParserException
from pydantic import ValidationError

# Reads agent/.env if it exists. Real environment variables win, so on a host
# (Render) the dashboard settings are used and no .env file is needed.
load_dotenv()


def get_llm():
    provider = os.getenv("LLM_PROVIDER", "ollama").lower()

    if provider == "ollama":
        from langchain_ollama import ChatOllama

        return ChatOllama(
            model=os.getenv("OLLAMA_MODEL", "qwen3:8b"),
            temperature=0,
            reasoning=False,
        )

    if provider == "groq":
        from langchain_groq import ChatGroq

        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY is not set")
        return ChatGroq(
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
            temperature=0,
            api_key=api_key,
        )

    raise ValueError(f"Unknown LLM_PROVIDER: {provider}")

def structured(llm, schema):
    """Structured output that retries when the model returns malformed data."""
    return llm.with_structured_output(schema).with_retry(
        retry_if_exception_type=(OutputParserException, ValidationError),
        stop_after_attempt=3,
    )