from typing import Dict, Type
from longcontext.model_adapters.base import BaseModelAdapter
from longcontext.model_adapters.deterministic import DeterministicModelAdapter
from longcontext.model_adapters.openai_adapter import OpenAIAdapter


_MODELS: Dict[str, BaseModelAdapter] = {
    "deterministic-eval-v1": DeterministicModelAdapter("deterministic-eval-v1", capability_level=1.0),
    "deterministic-eval-fast": DeterministicModelAdapter("deterministic-eval-fast", capability_level=0.9),
    "mock-gpt4-baseline": DeterministicModelAdapter("mock-gpt4-baseline", capability_level=0.96),
    "mock-llama3-baseline": DeterministicModelAdapter("mock-llama3-baseline", capability_level=0.88),
    "mock-claude-baseline": DeterministicModelAdapter("mock-claude-baseline", capability_level=0.95),
}


def get_model_adapter(model_id: str, **kwargs) -> BaseModelAdapter:
    if model_id in _MODELS:
        return _MODELS[model_id]
    if model_id.startswith("openai/") or model_id.startswith("vllm/") or model_id.startswith("ollama/"):
        return OpenAIAdapter(model_id=model_id, **kwargs)
    # Default to deterministic adapter if not recognized
    return DeterministicModelAdapter(model_id=model_id)


def list_available_models() -> Dict[str, str]:
    return {
        "deterministic-eval-v1": "Deterministic Reference Model (Standard)",
        "deterministic-eval-fast": "Deterministic Fast Model",
        "mock-gpt4-baseline": "Simulated GPT-4o Long-Context Baseline",
        "mock-llama3-baseline": "Simulated Llama-3.1-70B Baseline",
        "mock-claude-baseline": "Simulated Claude-3.5-Sonnet Baseline",
    }
