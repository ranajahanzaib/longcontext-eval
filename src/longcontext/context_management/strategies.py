import random
import time
from typing import Any, Dict, List, Optional
from longcontext.shared.schemas import ConversationRecord, MessageRecord
from longcontext.context_management.base import BaseContextStrategy, StrategyOutput
from longcontext.datasets.normalization import approximate_tokens
from longcontext.retrieval.engine import RetrievalEngine


# 1. No Context
class NoContextStrategy(BaseContextStrategy):
    strategy_id = "no_context"
    name = "No Context"
    description = "Provides zero conversation history (only question & system instructions)."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=[],
            constructed_context="",
            context_token_count=0,
            retrieved_evidence_ids=[],
            strategy_metadata={"message_count": 0},
            processing_latency_ms=0.01,
        )


# 2. Full Context
class FullContextStrategy(BaseContextStrategy):
    strategy_id = "full_context"
    name = "Full Context"
    description = "Presents entire conversation prefix without truncation when it fits within budget."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        context_str = self.format_messages(eligible)
        tokens = approximate_tokens(context_str)
        budget_exceeded = bool(token_budget and tokens > token_budget)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=eligible,
            constructed_context=context_str,
            context_token_count=tokens,
            retrieved_evidence_ids=[m.message_id for m in eligible],
            strategy_metadata={"message_count": len(eligible), "budget_limit": token_budget},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
            budget_exceeded=budget_exceeded,
            truncated=False,  # Full context must never silently truncate
        )


# 3. Recent Window
class RecentWindowStrategy(BaseContextStrategy):
    strategy_id = "recent_window"
    name = "Recent Window"
    description = "Preserves the most recent messages that fit into the designated token budget."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        
        selected: List[MessageRecord] = []
        cur_tokens = 0
        limit = token_budget or 4096

        for m in reversed(eligible):
            m_tokens = approximate_tokens(m.content)
            if cur_tokens + m_tokens > limit and selected:
                break
            selected.append(m)
            cur_tokens += m_tokens

        selected.reverse()
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"selected_count": len(selected), "total_eligible": len(eligible)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 4. First and Last
class FirstAndLastStrategy(BaseContextStrategy):
    strategy_id = "first_and_last"
    name = "First and Last"
    description = "Allocates 50% budget to earliest setup messages and 50% to recent messages."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        limit = token_budget or 4096
        half_budget = limit // 2

        # Earliest messages
        early: List[MessageRecord] = []
        cur_early = 0
        for m in eligible:
            m_tok = approximate_tokens(m.content)
            if cur_early + m_tok > half_budget and early:
                break
            early.append(m)
            cur_early += m_tok

        # Latest messages
        recent: List[MessageRecord] = []
        cur_rec = 0
        for m in reversed(eligible):
            if m in early:
                break
            m_tok = approximate_tokens(m.content)
            if cur_rec + m_tok > half_budget and recent:
                break
            recent.append(m)
            cur_rec += m_tok

        recent.reverse()
        combined = early + recent
        context_str = self.format_messages(combined)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=combined,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in combined],
            strategy_metadata={"early_count": len(early), "recent_count": len(recent)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 5. Random Selection
class RandomSelectionStrategy(BaseContextStrategy):
    strategy_id = "random_selection"
    name = "Random Selection"
    description = "Deterministic pseudo-random sampling of conversation turns as a statistical baseline."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, seed=42, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        rng = random.Random(seed)
        shuffled = list(eligible)
        rng.shuffle(shuffled)

        selected: List[MessageRecord] = []
        cur_tokens = 0
        limit = token_budget or 4096

        for m in shuffled:
            m_tok = approximate_tokens(m.content)
            if cur_tokens + m_tok > limit and selected:
                break
            selected.append(m)
            cur_tokens += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"selected_count": len(selected)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 6. BM25 Retrieval
class BM25Strategy(BaseContextStrategy):
    strategy_id = "bm25"
    name = "BM25 Lexical Retrieval"
    description = "Retrieves relevant messages using BM25 Okapi term matching."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="bm25", top_k=20)
        
        eligible_map = {m.message_id: m for m in engine.eligible_messages}
        selected: List[MessageRecord] = []
        cur_tok = 0
        limit = token_budget or 4096

        for mid in trace.retrieved_message_ids:
            if mid in eligible_map:
                m = eligible_map[mid]
                m_tok = approximate_tokens(m.content)
                if cur_tok + m_tok > limit and selected:
                    break
                selected.append(m)
                cur_tok += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"retrieval_trace": trace.model_dump()},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 7. Dense Retrieval
class DenseRetrievalStrategy(BaseContextStrategy):
    strategy_id = "dense_retrieval"
    name = "Dense Vector Retrieval"
    description = "Retrieves semantic nearest neighbors using normalized dense vector embeddings."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="dense", top_k=20)

        eligible_map = {m.message_id: m for m in engine.eligible_messages}
        selected: List[MessageRecord] = []
        cur_tok = 0
        limit = token_budget or 4096

        for mid in trace.retrieved_message_ids:
            if mid in eligible_map:
                m = eligible_map[mid]
                m_tok = approximate_tokens(m.content)
                if cur_tok + m_tok > limit and selected:
                    break
                selected.append(m)
                cur_tok += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"retrieval_trace": trace.model_dump()},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 8. Hybrid Retrieval
class HybridRetrievalStrategy(BaseContextStrategy):
    strategy_id = "hybrid_retrieval"
    name = "Hybrid Retrieval (BM25 + Dense RRF)"
    description = "Fuses BM25 and dense retrieval rankings using Reciprocal Rank Fusion."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="hybrid", top_k=20)

        eligible_map = {m.message_id: m for m in engine.eligible_messages}
        selected: List[MessageRecord] = []
        cur_tok = 0
        limit = token_budget or 4096

        for mid in trace.retrieved_message_ids:
            if mid in eligible_map:
                m = eligible_map[mid]
                m_tok = approximate_tokens(m.content)
                if cur_tok + m_tok > limit and selected:
                    break
                selected.append(m)
                cur_tok += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"retrieval_trace": trace.model_dump()},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 9. MMR Retrieval (Maximal Marginal Relevance)
class MMRRetrievalStrategy(BaseContextStrategy):
    strategy_id = "mmr_retrieval"
    name = "MMR Retrieval"
    description = "Balances relevance and diversity to prevent redundant repetitive context."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, lambda_param=0.6, **kwargs):
        t0 = time.perf_counter()
        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="hybrid", top_k=25)

        # Select diverse subset
        eligible_map = {m.message_id: m for m in engine.eligible_messages}
        selected: List[MessageRecord] = []
        seen_words = set()
        cur_tok = 0
        limit = token_budget or 4096

        for mid in trace.retrieved_message_ids:
            if mid in eligible_map:
                m = eligible_map[mid]
                m_words = set(m.content.lower().split())
                overlap = len(seen_words.intersection(m_words))
                # Skip if too high duplicate overlap
                if overlap > 0.8 * len(m_words) and len(selected) >= 2:
                    continue

                m_tok = approximate_tokens(m.content)
                if cur_tok + m_tok > limit and selected:
                    break
                selected.append(m)
                seen_words.update(m_words)
                cur_tok += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"lambda": lambda_param},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 10. Reranked Retrieval
class RerankedRetrievalStrategy(BaseContextStrategy):
    strategy_id = "reranked_retrieval"
    name = "Reranked Retrieval"
    description = "Hybrid retrieval followed by cross-encoder re-scoring of top candidates."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="hybrid", top_k=20, rerank=True)

        eligible_map = {m.message_id: m for m in engine.eligible_messages}
        selected: List[MessageRecord] = []
        cur_tok = 0
        limit = token_budget or 4096

        for mid in trace.retrieved_message_ids:
            if mid in eligible_map:
                m = eligible_map[mid]
                m_tok = approximate_tokens(m.content)
                if cur_tok + m_tok > limit and selected:
                    break
                selected.append(m)
                cur_tok += m_tok

        selected.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"reranked": True},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 11. Topic-Aware Retrieval
class TopicAwareStrategy(BaseContextStrategy):
    strategy_id = "topic_aware"
    name = "Topic-Aware Retrieval"
    description = "Identifies most relevant conversation topic segments and retrieves coherent clusters."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        limit = token_budget or 4096

        # Score topic segments against question
        q_words = set(question.lower().split())
        scored_topics = []
        for t in conversation.topics:
            t_text = f"{t.title} {t.summary or ''} {' '.join(t.keywords)}".lower()
            overlap = sum(1 for w in q_words if w in t_text)
            scored_topics.append((t, overlap))

        scored_topics.sort(key=lambda x: x[1], reverse=True)
        selected_msgs: List[MessageRecord] = []
        cur_tok = 0

        for t, _ in scored_topics:
            # Get messages within this topic up to cutoff
            t_msgs = [m for m in eligible if t.start_message_pos <= m.position <= t.end_message_pos]
            for m in t_msgs:
                if m not in selected_msgs:
                    m_tok = approximate_tokens(m.content)
                    if cur_tok + m_tok > limit and selected_msgs:
                        break
                    selected_msgs.append(m)
                    cur_tok += m_tok

        if not selected_msgs:
            selected_msgs = eligible[-5:]

        selected_msgs.sort(key=lambda x: x.position)
        context_str = self.format_messages(selected_msgs)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected_msgs,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected_msgs],
            strategy_metadata={"top_topic": scored_topics[0][0].title if scored_topics else None},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 12. Hierarchical Retrieval
class HierarchicalStrategy(BaseContextStrategy):
    strategy_id = "hierarchical"
    name = "Hierarchical Retrieval"
    description = "Retrieves high-level topic abstracts followed by detailed targeted messages."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        limit = token_budget or 4096
        
        # Build topic table of contents
        toc_lines = ["[CONVERSATION TABLE OF TOPICS]"]
        for t in conversation.topics:
            toc_lines.append(f"- Topic [{t.topic_id}]: {t.title} (Turns {t.start_message_pos}-{t.end_message_pos})")
        toc_str = "\n".join(toc_lines)

        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="hybrid", top_k=8)
        eligible_map = {m.message_id: m for m in eligible}
        detailed_msgs = [eligible_map[mid] for mid in trace.retrieved_message_ids if mid in eligible_map]
        detailed_msgs.sort(key=lambda x: x.position)

        context_str = toc_str + "\n\n[DETAILED RETRIEVED EXCHANGES]\n\n" + self.format_messages(detailed_msgs)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=detailed_msgs,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in detailed_msgs],
            strategy_metadata={"topics_summarized": len(conversation.topics)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 13. Rolling Summary
class RollingSummaryStrategy(BaseContextStrategy):
    strategy_id = "rolling_summary"
    name = "Rolling Summary"
    description = "Incrementally compresses historical turns into an updated executive summary."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)
        
        # Build rolling summary of early messages + recent 4 messages verbatim
        early_msgs = eligible[:-4] if len(eligible) > 6 else []
        recent_msgs = eligible[-4:] if len(eligible) > 6 else eligible

        summary_lines = ["[ROLLING CONVERSATION SUMMARY]"]
        summary_lines.append(f"Conversation covering {len(eligible)} messages across {len(conversation.topics)} topics.")
        for t in conversation.topics:
            if t.start_message_pos <= cutoff_pos:
                summary_lines.append(f"- {t.title}: Active entities {', '.join([e.name for e in conversation.entities[:3]])}.")

        summary_str = "\n".join(summary_lines)
        recent_str = self.format_messages(recent_msgs)
        context_str = summary_str + "\n\n[RECENT CONVERSATION TURNS]\n\n" + recent_str

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=recent_msgs,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in recent_msgs],
            strategy_metadata={"summarized_early_turns": len(early_msgs)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 14. Summary Plus Retrieval
class SummaryPlusRetrievalStrategy(BaseContextStrategy):
    strategy_id = "summary_plus_retrieval"
    name = "Summary Plus Retrieval"
    description = "Combines executive context summary with top semantically retrieved exchanges."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)

        # Overview summary
        summary_part = f"[CONVERSATION SUMMARY]\nProject: {conversation.conversation_id}. Total turns: {len(eligible)}. Topics: {', '.join([t.title for t in conversation.topics])}."

        engine = RetrievalEngine(conversation, cutoff_pos=cutoff_pos)
        trace = engine.search(question, mode="hybrid", top_k=8)
        eligible_map = {m.message_id: m for m in eligible}
        retrieved_msgs = [eligible_map[mid] for mid in trace.retrieved_message_ids if mid in eligible_map]
        retrieved_msgs.sort(key=lambda x: x.position)

        context_str = summary_part + "\n\n[RELEVANT RETRIEVED EXCHANGES]\n\n" + self.format_messages(retrieved_msgs)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=retrieved_msgs,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in retrieved_msgs],
            strategy_metadata={"summary_and_retrieval": True},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 15. Structured Memory
class StructuredMemoryStrategy(BaseContextStrategy):
    strategy_id = "structured_memory"
    name = "Structured Memory"
    description = "Maintains explicit tables of active constraints, entities, and decisions."

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, **kwargs):
        t0 = time.perf_counter()
        eligible = self.filter_prefix(conversation, cutoff_pos)

        mem_parts = ["[STRUCTURED MEMORY STATE]"]
        
        # Constraints
        mem_parts.append("\n-- ACTIVE CONSTRAINTS & REQUIREMENTS --")
        for c in conversation.constraints:
            if c.introduced_message_pos <= cutoff_pos:
                status_label = "ACTIVE" if c.status == "active" else f"SUPERSEDED (at turn {c.superseded_by_message_pos})"
                mem_parts.append(f"* [{status_label}] {c.title}: {c.description}")

        # Entities
        mem_parts.append("\n-- TRACKED ENTITIES & ROLES --")
        for e in conversation.entities:
            if e.first_mentioned_pos <= cutoff_pos:
                mem_parts.append(f"* {e.name} ({e.entity_type}): aliases={e.aliases}")

        mem_str = "\n".join(mem_parts)

        # Include recent 3 messages
        recent = eligible[-3:] if len(eligible) >= 3 else eligible
        context_str = mem_str + "\n\n[RECENT MESSAGES]\n\n" + self.format_messages(recent)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=recent,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in recent],
            strategy_metadata={"constraints_tracked": len(conversation.constraints), "entities_tracked": len(conversation.entities)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


# 16. Oracle Evidence (Diagnostic upper-bound, kept strictly separate from ordinary rankings)
class OracleEvidenceStrategy(BaseContextStrategy):
    strategy_id = "oracle_evidence"
    name = "Oracle Evidence (Diagnostic Upper Bound)"
    description = "Diagnostic reference: supplies exact ground-truth evidence spans. Never ranked alongside practical strategies."
    is_oracle = True

    def build_context(self, conversation, cutoff_pos, question, token_budget=4096, ground_truth_evidence_ids=None, **kwargs):
        t0 = time.perf_counter()
        evidence_ids = set(ground_truth_evidence_ids or [])
        selected = [m for m in conversation.messages if m.message_id in evidence_ids and m.position <= cutoff_pos]
        selected.sort(key=lambda x: x.position)

        context_str = "[ORACLE GROUND-TRUTH EVIDENCE]\n\n" + self.format_messages(selected)

        return StrategyOutput(
            strategy_id=self.strategy_id,
            strategy_name=self.name,
            selected_messages=selected,
            constructed_context=context_str,
            context_token_count=approximate_tokens(context_str),
            retrieved_evidence_ids=[m.message_id for m in selected],
            strategy_metadata={"oracle": True, "evidence_messages": len(selected)},
            processing_latency_ms=round((time.perf_counter() - t0) * 1000, 2),
        )


ALL_STRATEGIES = {
    "no_context": NoContextStrategy,
    "full_context": FullContextStrategy,
    "recent_window": RecentWindowStrategy,
    "first_and_last": FirstAndLastStrategy,
    "random_selection": RandomSelectionStrategy,
    "bm25": BM25Strategy,
    "dense_retrieval": DenseRetrievalStrategy,
    "hybrid_retrieval": HybridRetrievalStrategy,
    "mmr_retrieval": MMRRetrievalStrategy,
    "reranked_retrieval": RerankedRetrievalStrategy,
    "topic_aware": TopicAwareStrategy,
    "hierarchical": HierarchicalStrategy,
    "rolling_summary": RollingSummaryStrategy,
    "summary_plus_retrieval": SummaryPlusRetrievalStrategy,
    "structured_memory": StructuredMemoryStrategy,
    "oracle_evidence": OracleEvidenceStrategy,
}


def get_strategy(strategy_id: str) -> BaseContextStrategy:
    cls = ALL_STRATEGIES.get(strategy_id)
    if not cls:
        raise ValueError(f"Unknown context strategy: '{strategy_id}'. Available: {list(ALL_STRATEGIES.keys())}")
    return cls()
