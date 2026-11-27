import re
from typing import List, Tuple
from rank_bm25 import BM25Okapi
from longcontext.retrieval.chunker import Chunk


def tokenize(text: str) -> List[str]:
    return [w for w in re.findall(r"\w+", text.lower()) if len(w) > 1]


class BM25Retriever:
    """BM25 Okapi lexical retriever over text chunks."""

    def __init__(self, chunks: List[Chunk]):
        self.chunks = chunks
        self.corpus = [tokenize(c.text) for c in chunks]
        self.bm25 = BM25Okapi(self.corpus) if self.corpus and any(self.corpus) else None

    def search(self, query: str, top_k: int = 5) -> List[Tuple[Chunk, float]]:
        if not self.bm25 or not self.chunks:
            return []
        tokenized_query = tokenize(query)
        if not tokenized_query:
            return [(c, 0.0) for c in self.chunks[:top_k]]

        scores = self.bm25.get_scores(tokenized_query)
        scored_pairs = list(zip(self.chunks, scores))
        scored_pairs.sort(key=lambda x: x[1], reverse=True)
        return scored_pairs[:top_k]
