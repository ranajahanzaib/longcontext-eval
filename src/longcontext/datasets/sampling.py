import random
from typing import Dict, List
from longcontext.shared.schemas import ConversationRecord


def assign_length_bucket(message_count: int) -> str:
    if message_count < 20:
        return "10-19"
    elif message_count < 50:
        return "20-49"
    elif message_count < 100:
        return "50-99"
    elif message_count < 200:
        return "100-199"
    else:
        return "200+"


def assign_token_bucket(approx_tokens: int) -> str:
    if approx_tokens < 4000:
        return "<4k"
    elif approx_tokens < 8000:
        return "4k-8k"
    elif approx_tokens < 16000:
        return "8k-16k"
    elif approx_tokens < 32000:
        return "16k-32k"
    elif approx_tokens < 64000:
        return "32k-64k"
    elif approx_tokens < 128000:
        return "64k-128k"
    else:
        return "128k+"


def stratified_sample(
    conversations: List[ConversationRecord],
    target_count: int,
    seed: int = 42,
) -> List[ConversationRecord]:
    """Stratified sampling across conversation-length and token buckets."""
    rng = random.Random(seed)
    buckets: Dict[str, List[ConversationRecord]] = {}
    for c in conversations:
        b = assign_length_bucket(c.message_count)
        buckets.setdefault(b, []).append(c)

    sampled: List[ConversationRecord] = []
    if not buckets:
        return sampled

    per_bucket = max(1, target_count // len(buckets))
    for bucket_name, bucket_items in sorted(buckets.items()):
        shuffled = list(bucket_items)
        rng.shuffle(shuffled)
        sampled.extend(shuffled[:per_bucket])

    # If short, fill from remaining
    if len(sampled) < target_count:
        remaining = [c for c in conversations if c not in sampled]
        rng.shuffle(remaining)
        sampled.extend(remaining[: target_count - len(sampled)])

    return sampled[:target_count]
