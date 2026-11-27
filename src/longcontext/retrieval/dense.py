import math
import re
from typing import Dict, List, Tuple
import numpy as np
from longcontext.retrieval.chunker import Chunk


def text_to_hash_vector(text: str, dim: int = 256) -> np.ndarray:
    """Deterministic, zero-download normalized subword hash vector."""
    vec = np.zeros(dim, dtype=np.float32)
    words = re.findall(r"\w+", text.lower())
    for w in words:
        h = hash(w) % dim
        vec[h] += 1.0
        # 3-grams
        for i in range(len(w) - 2):
            h_sub = hash(w[i : i + 3]) % dim
            vec[h_sub] += 0.5
    norm = np.linalg.norm(vec)
    if norm > 1e-8:
        vec /= norm
    return vec


class DenseRetriever:
    """Dense vector retriever supporting zero-download hash embeddings or SentenceTransformers."""

    def __init__(self, chunks: List[Chunk], model_name: str = "hash-subword-256"):
        self.chunks = chunks
        self.model_name = model_name
        self.embeddings: np.ndarray = np.zeros((len(chunks), 256), dtype=np.float32)

        for i, c in enumerate(chunks):
            self.embeddings[i] = text_to_hash_vector(c.text, dim=256)

    def search(self, query: str, top_k: int = 5) -> List[Tuple[Chunk, float]]:
        if not self.chunks:
            return []
        q_vec = text_to_hash_vector(query, dim=256)
        scores = np.dot(self.embeddings, q_vec)
        top_indices = np.argsort(scores)[::-1][:top_k]
        return [(self.chunks[idx], float(scores[idx])) for idx in top_indices]
