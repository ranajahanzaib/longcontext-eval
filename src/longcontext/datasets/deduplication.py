import hashlib
from typing import Dict, List, Set, Tuple
from longcontext.shared.schemas import ConversationRecord


def compute_conversation_hash(conv: ConversationRecord) -> str:
    """Computes exact sha256 of all message contents in order."""
    hasher = hashlib.sha256()
    for m in conv.messages:
        hasher.update(m.role.value.encode("utf-8"))
        hasher.update(b":")
        hasher.update(m.content.strip().encode("utf-8"))
        hasher.update(b"\n")
    return hasher.hexdigest()


def compute_char_ngrams(text: str, n: int = 5) -> Set[str]:
    cleaned = "".join(text.lower().split())
    if len(cleaned) < n:
        return {cleaned}
    return {cleaned[i : i + n] for i in range(len(cleaned) - n + 1)}


def jaccard_similarity(s1: Set[str], s2: Set[str]) -> float:
    if not s1 or not s2:
        return 0.0
    intersection = len(s1.intersection(s2))
    union = len(s1.union(s2))
    return intersection / union if union > 0 else 0.0


class Deduplicator:
    """Detects exact and near-duplicate conversations."""

    def __init__(self, near_duplicate_threshold: float = 0.85):
        self.threshold = near_duplicate_threshold
        self.seen_exact_hashes: Dict[str, str] = {}
        self.conversation_ngrams: Dict[str, Set[str]] = {}

    def is_duplicate(self, conv: ConversationRecord) -> Tuple[bool, str, float]:
        exact_hash = compute_conversation_hash(conv)
        if exact_hash in self.seen_exact_hashes:
            return True, self.seen_exact_hashes[exact_hash], 1.0

        full_text = " ".join([m.content for m in conv.messages])
        ngrams = compute_char_ngrams(full_text)

        for other_id, other_ngrams in self.conversation_ngrams.items():
            sim = jaccard_similarity(ngrams, other_ngrams)
            if sim >= self.threshold:
                return True, other_id, sim

        # Not duplicate
        self.seen_exact_hashes[exact_hash] = conv.conversation_id
        self.conversation_ngrams[conv.conversation_id] = ngrams
        return False, "", 0.0
