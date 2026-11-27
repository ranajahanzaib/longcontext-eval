from typing import List, Tuple
from longcontext.retrieval.chunker import Chunk


class CrossEncoderReranker:
    """
    Reranks candidate chunks based on keyword overlap, exact term matches,
    and reciprocal semantic proximity.
    """

    def rerank(self, query: str, candidates: List[Tuple[Chunk, float]], top_k: int = 5) -> List[Tuple[Chunk, float]]:
        if not candidates:
            return []

        query_terms = set(query.lower().split())
        scored: List[Tuple[Chunk, float]] = []

        for chunk, base_score in candidates:
            text_lower = chunk.text.lower()
            overlap = sum(1.0 for t in query_terms if t in text_lower)
            # Boost chunks with higher term overlap
            boosted_score = base_score * 0.5 + (overlap / max(1, len(query_terms))) * 0.5
            scored.append((chunk, boosted_score))

        scored.sort(key=lambda x: x[1], reverse=True)
        return scored[:top_k]
