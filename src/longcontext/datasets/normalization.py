import hashlib
import json
from typing import Any, Dict, List
from datetime import datetime
from longcontext.shared.schemas import (
    ConversationRecord,
    MessageRecord,
    MessageRole,
    PrivacyStatus,
    RedistributionStatus,
    TopicSegment,
    EntityRecord,
    ConstraintRecord,
)


def approximate_tokens(text: str) -> int:
    """Simple robust whitespace/punctuation-aware token approximation (~1.3 words per token)."""
    words = len(text.split())
    chars = len(text)
    # Average ~4 chars per token in English
    return max(1, max(words, chars // 4))


def normalize_raw_conversation(
    raw_data: Dict[str, Any],
    source_dataset: str,
    source_revision: str = "1.0.0",
    redistribution: RedistributionStatus = RedistributionStatus.RESEARCH_ONLY,
) -> ConversationRecord:
    """
    Normalizes arbitrary conversation records (WildChat, LMSYS, or generic JSON)
    into standard validated ConversationRecord.
    """
    conv_id = str(raw_data.get("conversation_id") or raw_data.get("id") or raw_data.get("session_id") or "conv_" + hashlib.md5(json.dumps(raw_data, sort_keys=True).encode()).hexdigest()[:12])
    
    raw_messages = raw_data.get("messages") or raw_data.get("conversation") or []
    normalized_messages: List[MessageRecord] = []
    
    total_tokens = 0
    user_turns = 0
    
    for idx, m in enumerate(raw_messages):
        msg_id = m.get("message_id") or f"{conv_id}_m{idx:03d}"
        role_str = str(m.get("role", "user")).lower()
        if role_str in ("human", "user"):
            role = MessageRole.USER
            user_turns += 1
        elif role_str in ("assistant", "ai", "bot", "model"):
            role = MessageRole.ASSISTANT
        elif role_str == "system":
            role = MessageRole.SYSTEM
        else:
            role = MessageRole.TOOL

        content = str(m.get("content", ""))
        tokens = approximate_tokens(content)
        total_tokens += tokens
        
        normalized_messages.append(
            MessageRecord(
                message_id=msg_id,
                conversation_id=conv_id,
                position=idx,
                role=role,
                content=content,
                timestamp=m.get("timestamp"),
                token_counts={"approx": tokens},
                topic_ids=m.get("topic_ids", []),
                redaction_status=PrivacyStatus.APPROVED,
            )
        )

    # Parse topics if present
    topics = []
    for t in raw_data.get("topics", []):
        topics.append(TopicSegment(**t))

    # Parse entities if present
    entities = []
    for e in raw_data.get("entities", []):
        entities.append(EntityRecord(**e))

    # Parse constraints if present
    constraints = []
    for c in raw_data.get("constraints", []):
        constraints.append(ConstraintRecord(**c))

    return ConversationRecord(
        conversation_id=conv_id,
        source_dataset=source_dataset,
        source_revision=source_revision,
        source_reference=raw_data.get("source_reference"),
        language=raw_data.get("language", "en"),
        message_count=len(normalized_messages),
        turn_count=user_turns,
        token_counts={"approx_total": total_tokens},
        topic_count=len(topics),
        privacy_status=PrivacyStatus.APPROVED,
        redistribution_status=redistribution,
        messages=normalized_messages,
        topics=topics,
        entities=entities,
        constraints=constraints,
        created_at=raw_data.get("created_at") or datetime.utcnow().isoformat(),
        schema_version="1.0.0",
    )
