import os
import time
import hashlib
from typing import Any, Callable, Dict, List, Optional
from longcontext.shared.schemas import (
    BenchmarkTaskRecord,
    ConversationRecord,
    EvaluationResult,
    ExperimentConfig,
    TaskCategory,
)
from longcontext.context_management.strategies import get_strategy
from longcontext.model_adapters.registry import get_model_adapter
from longcontext.metrics.scientific import (
    compute_exact_match,
    compute_normalized_exact_match,
    compute_token_f1,
    compute_retrieval_metrics,
    compute_temporal_pairwise_accuracy,
    compute_abstention_score,
)


def classify_failure(
    task: BenchmarkTaskRecord,
    prediction: str,
    retrieved_msg_ids: List[str],
    score: float,
) -> Optional[str]:
    """Classifies model failure into systematic failure taxonomy."""
    if score >= 0.8:
        return None

    req_evidence = set(task.evidence_message_ids)
    retrieved_set = set(retrieved_msg_ids)

    # 1. Did the strategy fail to retrieve evidence?
    if req_evidence and not req_evidence.intersection(retrieved_set):
        return "relevant_evidence_not_retrieved"

    # 2. Was evidence retrieved but ignored by model?
    if req_evidence and req_evidence.issubset(retrieved_set) and score < 0.5:
        return "relevant_evidence_retrieved_but_ignored"

    # 3. Task specific failure classification
    if task.task_type == TaskCategory.CONSTRAINT_TRACKING:
        if "mongodb" in prediction.lower() and "postgresql" not in prediction.lower():
            return "superseded_constraint_retained"
        return "user_constraint_omitted"

    if task.task_type == TaskCategory.TEMPORAL_ORDERING:
        return "incorrect_temporal_ordering"

    if task.task_type == TaskCategory.CONTRADICTION_DETECTION:
        return "contradiction_classification_error"

    if not task.answerable and "not mentioned" not in prediction.lower():
        return "incorrect_hallucinated_abstention"

    return "reasoning_or_extraction_failure"


class EvaluationRunner:
    """Executes benchmark tasks across model adapters and context management strategies."""

    def __init__(self, conversations: List[ConversationRecord]):
        self.conv_map = {c.conversation_id: c for c in conversations}

    def evaluate_task(
        self,
        task: BenchmarkTaskRecord,
        strategy_id: str,
        model_id: str,
        token_budget: Optional[int] = 4096,
        run_id: str = "run_eval",
    ) -> EvaluationResult:
        conv = self.conv_map.get(task.conversation_id)
        if not conv:
            raise ValueError(f"Conversation {task.conversation_id} not found in runner corpus")

        strategy = get_strategy(strategy_id)
        model = get_model_adapter(model_id)

        t_start = time.perf_counter()

        # Step 1: Context construction
        strat_out = strategy.build_context(
            conversation=conv,
            cutoff_pos=task.context_cutoff,
            question=task.question,
            token_budget=token_budget,
            ground_truth_evidence_ids=task.evidence_message_ids,
        )

        # Step 2: Model inference
        model_out = model.generate(
            question=task.question,
            context=strat_out.constructed_context,
            max_output_tokens=256,
        )

        total_latency = (time.perf_counter() - t_start) * 1000.0

        # Step 3: Compute scientific metrics
        em = compute_exact_match(model_out.prediction, task.reference_answer)
        nem = compute_normalized_exact_match(model_out.prediction, task.reference_answer, task.accepted_answers)
        p, r, f1 = compute_token_f1(model_out.prediction, task.reference_answer)

        retrieval_metrics = compute_retrieval_metrics(
            strat_out.retrieved_evidence_ids, task.evidence_message_ids, top_k=5
        )

        scores: Dict[str, float] = {
            "exact_match": em,
            "normalized_exact_match": nem,
            "token_precision": round(p, 4),
            "token_recall": round(r, 4),
            "token_f1": round(f1, 4),
            "retrieval_recall_at_5": retrieval_metrics["recall_at_k"],
            "retrieval_precision_at_5": retrieval_metrics["precision_at_k"],
            "retrieval_mrr": retrieval_metrics["mrr"],
            "retrieval_ndcg": retrieval_metrics["ndcg"],
            "retrieval_noise_ratio": retrieval_metrics["context_noise_ratio"],
        }

        # Task specific scoring
        if task.task_type == TaskCategory.TEMPORAL_ORDERING:
            truth_events = [e.get("event") for e in task.structured_answer.get("ordered_events", [])]
            if truth_events:
                temporal_acc = compute_temporal_pairwise_accuracy(model_out.prediction.split(","), truth_events)
                scores["temporal_pairwise_acc"] = temporal_acc

        if not task.answerable:
            abstention_score = compute_abstention_score(model_out.prediction, answerable=False)
            scores["abstention_accuracy"] = abstention_score

        # Primary composite score
        composite_score = nem
        if task.task_type == TaskCategory.TEMPORAL_ORDERING and "temporal_pairwise_acc" in scores:
            composite_score = max(nem, scores["temporal_pairwise_acc"])
        elif not task.answerable and "abstention_accuracy" in scores:
            composite_score = scores["abstention_accuracy"]
        elif composite_score == 0.0 and f1 > 0.6:
            composite_score = f1

        scores["primary_score"] = round(composite_score, 4)

        failure_type = classify_failure(
            task=task,
            prediction=model_out.prediction,
            retrieved_msg_ids=strat_out.retrieved_evidence_ids,
            score=composite_score,
        )

        context_hash = hashlib.sha256(strat_out.constructed_context.encode("utf-8")).hexdigest()[:16]

        return EvaluationResult(
            result_id=f"res_{run_id}_{task.task_id}",
            run_id=run_id,
            task_id=task.task_id,
            model_id=model_id,
            strategy_id=strategy_id,
            prediction=model_out.prediction,
            retrieved_message_ids=strat_out.retrieved_evidence_ids,
            presented_message_ids=[m.message_id for m in strat_out.selected_messages],
            presented_context_hash=context_hash,
            score_components=scores,
            input_tokens=model_out.input_tokens,
            output_tokens=model_out.output_tokens,
            latency_ms=round(total_latency, 2),
            inference_cost=model_out.cost_usd,
            error_type=failure_type,
            status="completed",
            evaluator_version="1.0.0",
        )

    def run_experiment(
        self,
        config: ExperimentConfig,
        tasks: List[BenchmarkTaskRecord],
        progress_callback: Optional[Callable[[int, int], None]] = None,
    ) -> List[EvaluationResult]:
        eligible_tasks = [t for t in tasks if not config.task_categories or t.task_type in config.task_categories]
        if config.max_tasks:
            eligible_tasks = eligible_tasks[: config.max_tasks]

        results = []
        for idx, t in enumerate(eligible_tasks):
            res = self.evaluate_task(
                task=t,
                strategy_id=config.strategy_id,
                model_id=config.model_id,
                token_budget=config.token_budget,
                run_id=config.run_id,
            )
            results.append(res)
            if progress_callback:
                progress_callback(idx + 1, len(eligible_tasks))

        return results
