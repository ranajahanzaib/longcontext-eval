"""
Dataset adapters for external benchmark datasets.
Includes metadata checks, licensing, and schema verification.
Does not redistribute restricted content or download enormous weights without explicit instruction.
"""

from typing import Any, Dict, List
from longcontext.shared.schemas import (
    ConversationRecord,
    RedistributionStatus,
)
from longcontext.datasets.normalization import normalize_raw_conversation


class WildChatAdapter:
    """Adapter for Allen AI WildChat / WildChat-1M datasets."""

    SOURCE_NAME = "allenai/WildChat-1M"
    LICENSE = "AI2 ImpACT License (Low Risk Research)"

    @classmethod
    def convert_record(cls, raw: Dict[str, Any]) -> ConversationRecord:
        # WildChat records typically have 'conversation_id', 'conversation', 'language', 'turn'
        raw_msgs = raw.get("conversation") or raw.get("messages") or []
        messages = []
        for m in raw_msgs:
            messages.append({
                "role": m.get("role"),
                "content": m.get("content"),
                "timestamp": m.get("timestamp"),
            })

        data = {
            "conversation_id": raw.get("conversation_id") or raw.get("hash"),
            "language": raw.get("language", "en"),
            "messages": messages,
            "source_reference": f"WildChat-turn-{raw.get('turn', len(messages))}",
        }
        return normalize_raw_conversation(
            data,
            source_dataset=cls.SOURCE_NAME,
            source_revision="1.0.0",
            redistribution=RedistributionStatus.RESEARCH_ONLY,
        )


class LMSYSAdapter:
    """Adapter for LMSYS-Chat-1M dataset."""

    SOURCE_NAME = "lmsys/lmsys-chat-1m"
    LICENSE = "LMSYS Terms of Use (Access-controlled)"

    @classmethod
    def convert_record(cls, raw: Dict[str, Any]) -> ConversationRecord:
        raw_msgs = raw.get("conversation") or []
        messages = []
        for m in raw_msgs:
            messages.append({
                "role": m.get("role"),
                "content": m.get("content"),
            })

        data = {
            "conversation_id": raw.get("conversation_id"),
            "language": raw.get("language", "en"),
            "messages": messages,
            "source_reference": f"LMSYS-model-{raw.get('model', 'unknown')}",
        }
        return normalize_raw_conversation(
            data,
            source_dataset=cls.SOURCE_NAME,
            source_revision="1.0.0",
            redistribution=RedistributionStatus.RESTRICTED_SOURCE,
        )


class LongMemEvalAdapter:
    """Adapter for LongMemEval external benchmark."""

    SOURCE_NAME = "xiaowu0162/LongMemEval"
    LICENSE = "MIT / Research benchmark"

    @classmethod
    def convert_record(cls, raw: Dict[str, Any]) -> ConversationRecord:
        history = raw.get("history") or raw.get("messages") or []
        data = {
            "conversation_id": raw.get("id") or raw.get("eval_id"),
            "language": "en",
            "messages": history,
            "source_reference": "LongMemEval",
        }
        return normalize_raw_conversation(
            data,
            source_dataset=cls.SOURCE_NAME,
            source_revision="1.0.0",
            redistribution=RedistributionStatus.RESEARCH_ONLY,
        )
