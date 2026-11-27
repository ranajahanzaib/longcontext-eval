import abc
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class ModelOutput(BaseModel):
    model_id: str
    prediction: str
    input_tokens: int
    output_tokens: int
    latency_ms: float
    cost_usd: float = 0.0
    finish_reason: str = "stop"
    raw_response: Optional[Dict[str, Any]] = None


class BaseModelAdapter(abc.ABC):
    """Abstract base class for model adapters."""

    def __init__(self, model_id: str, context_window: int = 32768):
        self.model_id = model_id
        self.context_window = context_window

    @abc.abstractmethod
    def generate(
        self,
        question: str,
        context: str,
        system_prompt: Optional[str] = None,
        max_output_tokens: int = 512,
        temperature: float = 0.0,
        **kwargs,
    ) -> ModelOutput:
        pass

    def count_tokens(self, text: str) -> int:
        from longcontext.datasets.normalization import approximate_tokens
        return approximate_tokens(text)
