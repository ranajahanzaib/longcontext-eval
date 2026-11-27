import time
from typing import Any, Dict, Optional
import httpx
from longcontext.model_adapters.base import BaseModelAdapter, ModelOutput
from longcontext.datasets.normalization import approximate_tokens


class OpenAIAdapter(BaseModelAdapter):
    """Adapter for OpenAI, vLLM, Ollama, or LiteLLM endpoints."""

    def __init__(
        self,
        model_id: str,
        api_base: str = "https://api.openai.com/v1",
        api_key: Optional[str] = None,
        context_window: int = 128000,
        timeout_seconds: float = 60.0,
    ):
        super().__init__(model_id=model_id, context_window=context_window)
        self.api_base = api_base.rstrip("/")
        self.api_key = api_key or "NO_KEY"
        self.timeout_seconds = timeout_seconds

    def generate(
        self,
        question: str,
        context: str,
        system_prompt: Optional[str] = None,
        max_output_tokens: int = 512,
        temperature: float = 0.0,
        **kwargs,
    ) -> ModelOutput:
        t0 = time.perf_counter()
        sys_msg = system_prompt or "You are an expert scientific evaluator analyzing a long conversation. Answer accurately using only verified information from the conversation."

        user_content = f"Historical Conversation Excerpt:\n```\n{context}\n```\n\nQuestion: {question}\nAnswer:"

        payload = {
            "model": self.model_id,
            "messages": [
                {"role": "system", "content": sys_msg},
                {"role": "user", "content": user_content},
            ],
            "max_tokens": max_output_tokens,
            "temperature": temperature,
        }

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

        try:
            with httpx.Client(timeout=self.timeout_seconds) as client:
                resp = client.post(f"{self.api_base}/chat/completions", json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()

            choice = data["choices"][0]
            pred = choice["message"]["content"]
            usage = data.get("usage", {})
            in_tok = usage.get("prompt_tokens", approximate_tokens(context) + approximate_tokens(question))
            out_tok = usage.get("completion_tokens", approximate_tokens(pred))

            return ModelOutput(
                model_id=self.model_id,
                prediction=pred.strip(),
                input_tokens=in_tok,
                output_tokens=out_tok,
                latency_ms=round((time.perf_counter() - t0) * 1000, 2),
                finish_reason=choice.get("finish_reason", "stop"),
                raw_response=data,
            )
        except Exception as e:
            return ModelOutput(
                model_id=self.model_id,
                prediction=f"ERROR: {str(e)}",
                input_tokens=approximate_tokens(context),
                output_tokens=0,
                latency_ms=round((time.perf_counter() - t0) * 1000, 2),
                finish_reason="error",
            )
