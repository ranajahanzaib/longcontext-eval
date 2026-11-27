from typing import List, Dict, Any
from longcontext.shared.schemas import MessageRecord, MessageRole


class Chunk:
    def __init__(self, chunk_id: str, text: str, message_ids: List[str], metadata: Dict[str, Any] = None):
        self.chunk_id = chunk_id
        self.text = text
        self.message_ids = message_ids
        self.metadata = metadata or {}


def chunk_by_message(messages: List[MessageRecord]) -> List[Chunk]:
    chunks = []
    for m in messages:
        chunks.append(
            Chunk(
                chunk_id=f"chk_msg_{m.message_id}",
                text=f"{m.role.value}: {m.content}",
                message_ids=[m.message_id],
                metadata={"position": m.position, "role": m.role.value},
            )
        )
    return chunks


def chunk_by_turn(messages: List[MessageRecord]) -> List[Chunk]:
    chunks = []
    i = 0
    turn_idx = 0
    while i < len(messages):
        m = messages[i]
        turn_msgs = [m]
        text_parts = [f"{m.role.value}: {m.content}"]
        msg_ids = [m.message_id]
        
        # If user message followed by assistant message, pair them as one conversational turn
        if m.role == MessageRole.USER and i + 1 < len(messages) and messages[i + 1].role == MessageRole.ASSISTANT:
            a = messages[i + 1]
            turn_msgs.append(a)
            text_parts.append(f"{a.role.value}: {a.content}")
            msg_ids.append(a.message_id)
            i += 1

        chunks.append(
            Chunk(
                chunk_id=f"chk_turn_{turn_idx:03d}",
                text="\n".join(text_parts),
                message_ids=msg_ids,
                metadata={"turn_index": turn_idx},
            )
        )
        turn_idx += 1
        i += 1

    return chunks


def chunk_sliding_window(messages: List[MessageRecord], window_size: int = 3, stride: int = 2) -> List[Chunk]:
    chunks = []
    chunk_idx = 0
    for start in range(0, len(messages), stride):
        sub = messages[start : start + window_size]
        if not sub:
            break
        text = "\n".join([f"{m.role.value}: {m.content}" for m in sub])
        msg_ids = [m.message_id for m in sub]
        chunks.append(
            Chunk(
                chunk_id=f"chk_win_{chunk_idx:03d}",
                text=text,
                message_ids=msg_ids,
                metadata={"start_pos": sub[0].position, "end_pos": sub[-1].position},
            )
        )
        chunk_idx += 1
    return chunks
