import time
from typing import Any, Dict, List, Optional
from pydantic import BaseModel
from longcontext.shared.schemas import ConversationRecord, MessageRecord
from longcontext.retrieval.chunker import (
    Chunk,
    chunk_by_message,
    chunk_by_turn,
    chunk_sliding_window,
)
from longcontext.retrieval.bm25 import BM25Retriever
from longcontext.retrieval.dense import DenseRetriever
from longcontext.retrieval.hybrid import HybridRetriever
from longcontext.retrieval.reranker import CrossEncoderReranker


class RetrievalSearchResult(BaseModel):
    chunk_id: str
    message_ids: List[str]
    text: str
    score: float
    rank: int


class RetrievalTrace(BaseModel):
    conversation_id: str
    query: str
    cutoff_pos: int
    retrieval_mode: str
    results: List[RetrievalSearchResult]
    retrieved_message_ids: List[str]
    latency_ms: float
    total_candidates: int


class RetrievalEngine:
    """
    Unified retrieval engine enforcing strict prefix bounds:
    messages after context_cutoff are strictly inaccessible.
    """

    def __init__(self, conversation: ConversationRecord, cutoff_pos: Optional[int] = None, chunk_mode: str = "message"):
        self.conversation = conversation
        self.cutoff_pos = cutoff_pos if cutoff_pos is not None else len(conversation.messages)
        
        # Strict boundary check: only include messages up to cutoff_pos
        self.eligible_messages: List[MessageRecord] = [
            m for m in conversation.messages if m.position <= self.cutoff_pos
        ]

        if chunk_mode == "turn":
            self.chunks = chunk_by_turn(self.eligible_messages)
        elif chunk_mode == "window":
            self.chunks = chunk_sliding_window(self.eligible_messages, window_size=3, stride=2)
        else:
            self.chunks = chunk_by_message(self.eligible_messages)

        self.bm25 = BM25Retriever(self.chunks)
        self.dense = DenseRetriever(self.chunks)
        self.hybrid = HybridRetriever(self.chunks)
        self.reranker = CrossEncoderReranker()

    def search(
        self,
        query: str,
        mode: str = "hybrid",
        top_k: int = 5,
        rerank: bool = False,
    ) -> RetrievalTrace:
        start_time = time.perf_counter()

        if mode == "bm25":
            raw_results = self.bm25.search(query, top_k=top_k)
        elif mode == "dense":
            raw_results = self.dense.search(query, top_k=top_k)
        else:
            raw_results = self.hybrid.search(query, top_k=top_k)

        if rerank and raw_results:
            raw_results = self.reranker.rerank(query, raw_results, top_k=top_k)

        latency_ms = (time.perf_counter() - start_time) * 1000.0

        retrieved_msg_ids: List[str] = []
        formatted_results: List[RetrievalSearchResult] = []
        for rank, (chunk, score) in enumerate(raw_results):
            formatted_results.append(
                RetrievalSearchResult(
                    chunk_id=chunk.chunk_id,
                    message_ids=chunk.message_ids,
                    text=chunk.text,
                    score=float(score),
                    rank=rank + 1,
                )
            )
            for mid in chunk.message_ids:
                if mid not in retrieved_msg_ids:
                    retrieved_msg_ids.append(mid)

        return RetrievalTrace(
            conversation_id=self.conversation.conversation_id,
            query=query,
            cutoff_pos=self.cutoff_pos,
            retrieval_mode=mode,
            results=formatted_results,
            retrieved_message_ids=retrieved_msg_ids,
            latency_ms=round(latency_ms, 2),
            total_candidates=len(self.chunks),
        )
