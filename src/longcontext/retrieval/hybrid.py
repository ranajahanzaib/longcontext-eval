from typing import Dict, List, Tuple
from longcontext.retrieval.chunker import Chunk
from longcontext.retrieval.bm25 import BM25Retriever
from longcontext.retrieval.dense import DenseRetriever


class HybridRetriever:
    """
    Hybrid retriever combining BM25 lexical search and Dense vector search
    using Reciprocal Rank Fusion (RRF).
    RRF score = 1 / (k + rank_bm25) + 1 / (k + rank_dense)
    """

    def __init__(self, chunks: List[Chunk], rrf_k: int = 60):
        self.chunks = chunks
        self.bm25 = BM25Retriever(chunks)
        self.dense = DenseRetriever(chunks)
        self.rrf_k = rrf_k

    def search(self, query: str, top_k: int = 5) -> List[Tuple[Chunk, float]]:
        if not self.chunks:
            return []

        bm25_results = self.bm25.search(query, top_k=len(self.chunks))
        dense_results = self.dense.search(query, top_k=len(self.chunks))

        scores: Dict[str, float] = {}
        chunk_map: Dict[str, Chunk] = {c.chunk_id: c for c in self.chunks}

        # Add BM25 reciprocal ranks
        for rank, (chunk, _) in enumerate(bm25_results):
            scores[chunk.chunk_id] = scores.get(chunk.chunk_id, 0.0) + (1.0 / (self.rrf_k + rank + 1))

        # Add Dense reciprocal ranks
        for rank, (chunk, _) in enumerate(dense_results):
            scores[chunk.chunk_id] = scores.get(chunk.chunk_id, 0.0) + (1.0 / (self.rrf_k + rank + 1))

        sorted_chunks = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        return [(chunk_map[cid], score) for cid, score in sorted_chunks[:top_k]]
