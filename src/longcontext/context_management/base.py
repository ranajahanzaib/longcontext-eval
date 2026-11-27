import abc
import time
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
from longcontext.shared.schemas import ConversationRecord, MessageRecord
from longcontext.datasets.normalization import approximate_tokens


class StrategyOutput(BaseModel):
    strategy_id: str
    strategy_name: str
    selected_messages: List[MessageRecord]
    constructed_context: str
    context_token_count: int
    retrieved_evidence_ids: List[str] = Field(default_factory=list)
    strategy_metadata: Dict[str, Any] = Field(default_factory=dict)
    processing_latency_ms: float = 0.0
    budget_exceeded: bool = False
    truncated: bool = False


class BaseContextStrategy(abc.ABC):
    """Abstract base class for all context management strategies."""

    strategy_id: str = "base"
    name: str = "Base Strategy"
    description: str = "Abstract strategy base"
    is_oracle: bool = False

    @abc.abstractmethod
    def build_context(
        self,
        conversation: ConversationRecord,
        cutoff_pos: int,
        question: str,
        token_budget: Optional[int] = 4096,
        ground_truth_evidence_ids: Optional[List[str]] = None,
        **kwargs,
    ) -> StrategyOutput:
        pass

    def filter_prefix(self, conversation: ConversationRecord, cutoff_pos: int) -> List[MessageRecord]:
        """Strictly enforces that messages after cutoff_pos are never visible."""
        return [m for m in conversation.messages if m.position <= cutoff_pos]

    def format_messages(self, messages: List[MessageRecord]) -> str:
        parts = []
        for m in sorted(messages, key=lambda x: x.position):
            parts.append(f"[{m.position}] {m.role.value.upper()}: {m.content}")
        return "\n\n".join(parts)
