import os
import json
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from longcontext.shared.schemas import (
    BenchmarkTaskRecord,
    ConversationRecord,
    EvaluationResult,
    ExperimentConfig,
    TaskCategory,
)
from longcontext.datasets.fixtures import build_synthetic_fixtures
from longcontext.context_management.strategies import ALL_STRATEGIES, get_strategy
from longcontext.model_adapters.registry import list_available_models, get_model_adapter
from longcontext.retrieval.engine import RetrievalEngine
from longcontext.evaluation.runner import EvaluationRunner
from longcontext.evaluation.persistence import BenchmarkStorage
from longcontext.metrics.stats import conversation_clustered_bootstrap_ci, paired_bootstrap_difference

app = FastAPI(
    title="LongContext-Eval API",
    description="Scientific Benchmarking Platform for Evaluating Long Human-AI Conversations",
    version="1.0.0",
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global in-memory cache loaded from disk or built-in fixtures
DATA_DIR = os.getenv("LONGCONTEXT_DATA_DIR", "data")
storage = BenchmarkStorage(data_dir=DATA_DIR)

_CONVERSATIONS: List[ConversationRecord] = []
_TASKS: List[BenchmarkTaskRecord] = []


def load_initial_data():
    global _CONVERSATIONS, _TASKS
    convs_file = f"{DATA_DIR}/fixtures/conversations.json"
    tasks_file = f"{DATA_DIR}/fixtures/benchmark_tasks.json"

    if os.path.exists(convs_file) and os.path.exists(tasks_file):
        with open(convs_file, "r", encoding="utf-8") as f:
            c_data = json.load(f)
            _CONVERSATIONS = [ConversationRecord(**c) for c in c_data]
        with open(tasks_file, "r", encoding="utf-8") as f:
            t_data = json.load(f)
            _TASKS = [BenchmarkTaskRecord(**t) for t in t_data]
    else:
        # Fallback to in-memory generator
        _CONVERSATIONS, _TASKS = build_synthetic_fixtures()


load_initial_data()


# -----------------------------------------------------------------------------
# 1. System Health & Overview
# -----------------------------------------------------------------------------
@app.get("/api/v1/health")
def get_health():
    return {
        "status": "healthy",
        "service": "LongContext-Eval Analytical Engine",
        "version": "1.0.0",
        "loaded_conversations": len(_CONVERSATIONS),
        "loaded_tasks": len(_TASKS),
    }


@app.get("/api/v1/overview")
def get_overview():
    total_messages = sum(c.message_count for c in _CONVERSATIONS)
    total_tokens = sum(c.token_counts.get("approx_total", 0) for c in _CONVERSATIONS)
    categories = list(set(t.task_type.value for t in _TASKS))
    experiments = storage.list_experiments()

    return {
        "tagline": "Understanding conversations beyond the context window.",
        "eligible_conversations": len(_CONVERSATIONS),
        "total_messages": total_messages,
        "total_approx_tokens": total_tokens,
        "approved_evaluation_tasks": len(_TASKS),
        "task_categories": categories,
        "evaluated_models": list(list_available_models().keys()),
        "evaluated_strategies": list(ALL_STRATEGIES.keys()),
        "completed_experiments": len(experiments),
        "dataset_notice": "Platform seeded with deterministic synthetic research fixtures. Zero fabricated claims.",
    }


# -----------------------------------------------------------------------------
# 2. Datasets Directory
# -----------------------------------------------------------------------------
@app.get("/api/v1/datasets")
def list_datasets():
    return [
        {
            "id": "synthetic-fixtures",
            "name": "LongContext-Eval Native Research Fixtures",
            "source": "Synthesized Multi-Turn Engineering & Clinical Conversations",
            "license": "MIT (Open for Academic & Benchmark Reproducibility)",
            "conversation_count": len(_CONVERSATIONS),
            "approved_tasks": len(_TASKS),
            "privacy_reviewed": True,
            "status": "released",
            "redistribution": "unrestricted",
        },
        {
            "id": "allenai-wildchat",
            "name": "Allen AI WildChat-1M Adapter",
            "source": "allenai/WildChat-1M (Filtered Release)",
            "license": "AI2 ImpACT License (Low Risk Research)",
            "conversation_count": "1,000,000+ (Adapter Available)",
            "approved_tasks": "Import On-Demand",
            "privacy_reviewed": True,
            "status": "adapter_ready",
            "redistribution": "research_only",
        },
        {
            "id": "lmsys-chat-1m",
            "name": "LMSYS-Chat-1M Adapter",
            "source": "lmsys/lmsys-chat-1m",
            "license": "LMSYS Terms of Use (Access-controlled)",
            "conversation_count": "1,000,000 (Adapter Available)",
            "approved_tasks": "Import On-Demand",
            "privacy_reviewed": True,
            "status": "adapter_ready",
            "redistribution": "restricted_source",
        },
    ]


@app.get("/api/v1/datasets/{dataset_id}")
def get_dataset(dataset_id: str):
    datasets = {d["id"]: d for d in list_datasets()}
    if dataset_id not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return datasets[dataset_id]


# -----------------------------------------------------------------------------
# 3. Conversations Explorer & Investigation
# -----------------------------------------------------------------------------
@app.get("/api/v1/conversations")
def list_conversations(
    limit: int = 50,
    offset: int = 0,
    min_messages: Optional[int] = None,
    max_messages: Optional[int] = None,
    search: Optional[str] = None,
):
    filtered = _CONVERSATIONS
    if min_messages is not None:
        filtered = [c for c in filtered if c.message_count >= min_messages]
    if max_messages is not None:
        filtered = [c for c in filtered if c.message_count <= max_messages]
    if search:
        s_lower = search.lower()
        filtered = [
            c for c in filtered
            if s_lower in c.conversation_id.lower()
            or any(s_lower in t.title.lower() for t in c.topics)
            or any(s_lower in m.content.lower() for m in c.messages)
        ]

    total = len(filtered)
    paged = filtered[offset : offset + limit]

    summaries = []
    for c in paged:
        summaries.append({
            "conversation_id": c.conversation_id,
            "source_dataset": c.source_dataset,
            "message_count": c.message_count,
            "turn_count": c.turn_count,
            "token_count": c.token_counts.get("approx_total", 0),
            "topic_count": len(c.topics),
            "topics": [t.title for t in c.topics],
            "privacy_status": c.privacy_status.value,
            "first_message_preview": c.messages[0].content[:140] if c.messages else "",
        })

    return {"total": total, "offset": offset, "limit": limit, "conversations": summaries}


@app.get("/api/v1/conversations/{conv_id}")
def get_conversation(conv_id: str):
    for c in _CONVERSATIONS:
        if c.conversation_id == conv_id:
            return c
    raise HTTPException(status_code=404, detail=f"Conversation '{conv_id}' not found")


@app.get("/api/v1/conversations/{conv_id}/memory-map")
def get_memory_map(conv_id: str):
    """
    Dedicated endpoint powering the signature Conversation Memory Map visualization:
    returns message timeline, length bars, semantic topic bands, entity connections,
    and paired benchmark task evidence arcs.
    """
    conv = None
    for c in _CONVERSATIONS:
        if c.conversation_id == conv_id:
            conv = c
            break
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    tasks_for_conv = [t for t in _TASKS if t.conversation_id == conv_id]

    nodes = []
    for m in conv.messages:
        nodes.append({
            "message_id": m.message_id,
            "position": m.position,
            "role": m.role.value,
            "tokens": m.token_counts.get("approx", len(m.content.split())),
            "preview": m.content[:160],
            "topic_ids": m.topic_ids,
        })

    connections = []
    for t in tasks_for_conv:
        for mid in t.evidence_message_ids:
            # Evidence link to question context cutoff position
            connections.append({
                "task_id": t.task_id,
                "task_type": t.task_type.value,
                "question": t.question,
                "evidence_message_id": mid,
                "context_cutoff": t.context_cutoff,
                "difficulty": t.difficulty.value,
            })

    return {
        "conversation_id": conv.conversation_id,
        "message_count": conv.message_count,
        "topics": [t.model_dump() for t in conv.topics],
        "entities": [e.model_dump() for e in conv.entities],
        "constraints": [c.model_dump() for c in conv.constraints],
        "nodes": nodes,
        "evidence_connections": connections,
        "available_tasks": [t.task_id for t in tasks_for_conv],
    }


# -----------------------------------------------------------------------------
# 4. Benchmark Tasks Explorer
# -----------------------------------------------------------------------------
@app.get("/api/v1/benchmark/tasks")
def list_tasks(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    split: Optional[str] = None,
    conversation_id: Optional[str] = None,
):
    filtered = _TASKS
    if category:
        filtered = [t for t in filtered if t.task_type.value == category]
    if difficulty:
        filtered = [t for t in filtered if t.difficulty.value == difficulty]
    if split:
        filtered = [t for t in filtered if t.split == split]
    if conversation_id:
        filtered = [t for t in filtered if t.conversation_id == conversation_id]

    return {"total": len(filtered), "tasks": filtered}


@app.get("/api/v1/benchmark/tasks/{task_id}")
def get_task(task_id: str):
    for t in _TASKS:
        if t.task_id == task_id:
            return t
    raise HTTPException(status_code=404, detail="Benchmark task not found")


# -----------------------------------------------------------------------------
# 5. Leaderboard (Separated Tracks for Scientific Defensibility)
# -----------------------------------------------------------------------------
@app.get("/api/v1/leaderboard")
def get_leaderboard(track: str = Query("budget_constrained")):
    """
    Ranks models and strategies based on evaluated benchmark performance.
    Tracks are strictly separated:
    - 'budget_constrained': Practical context retrieval strategies under 4k/8k token budgets.
    - 'full_context': Full conversation context when it fits.
    - 'oracle_diagnostic': Ground-truth diagnostic upper-bound reference (never mixed with practical).
    """
    experiments = storage.list_experiments()
    leaderboard_entries = []

    # If experiments are saved in storage, aggregate them
    for exp in experiments:
        run_id = exp["run_id"]
        results = storage.get_experiment_results(run_id)
        if not results:
            continue

        strat_id = exp["strategy_id"]
        is_oracle = strat_id == "oracle_evidence"
        is_full = strat_id == "full_context"

        if track == "oracle_diagnostic" and not is_oracle:
            continue
        if track == "full_context" and not is_full:
            continue
        if track == "budget_constrained" and (is_oracle or is_full):
            continue

        scores = [r.score_components.get("primary_score", 0.0) for r in results]
        latencies = [r.latency_ms for r in results]
        tokens = [r.input_tokens for r in results]

        # Group by conversation for bootstrap CI
        by_conv: Dict[str, List[float]] = {}
        for r in results:
            # Find conv id for task
            matching_task = next((t for t in _TASKS if t.task_id == r.task_id), None)
            cid = matching_task.conversation_id if matching_task else "conv_unknown"
            by_conv.setdefault(cid, []).append(r.score_components.get("primary_score", 0.0))

        mean_s, ci_low, ci_high = conversation_clustered_bootstrap_ci(by_conv)

        # Task breakdown
        category_breakdown = {}
        for t_cat in TaskCategory:
            cat_tasks = [r for r in results if next((t for t in _TASKS if t.task_id == r.task_id and t.task_type == t_cat), None)]
            if cat_tasks:
                cat_mean = sum(cr.score_components.get("primary_score", 0.0) for cr in cat_tasks) / len(cat_tasks)
                category_breakdown[t_cat.value] = round(cat_mean, 3)

        leaderboard_entries.append({
            "run_id": run_id,
            "model_id": exp["model_id"],
            "strategy_id": strat_id,
            "benchmark_version": exp["benchmark_version"],
            "dataset_split": exp["dataset_split"],
            "score": mean_s,
            "ci_lower": ci_low,
            "ci_upper": ci_high,
            "task_coverage": f"{len(results)}/{len(_TASKS)}",
            "avg_latency_ms": round(float(sum(latencies) / len(latencies)), 1) if latencies else 0.0,
            "avg_input_tokens": int(sum(tokens) / len(tokens)) if tokens else 0,
            "category_scores": category_breakdown,
            "created_at": exp["created_at"],
            "is_oracle": is_oracle,
        })

    leaderboard_entries.sort(key=lambda x: x["score"], reverse=True)
    return {
        "track": track,
        "total_ranked": len(leaderboard_entries),
        "rankings": leaderboard_entries,
    }


# -----------------------------------------------------------------------------
# 6. Models & Strategies Directories
# -----------------------------------------------------------------------------
@app.get("/api/v1/models")
def list_models():
    models = list_available_models()
    return [{"id": k, "name": v, "context_window": 65536, "is_local": True} for k, v in models.items()]


@app.get("/api/v1/models/{model_id}")
def get_model(model_id: str):
    models = list_available_models()
    if model_id not in models:
        raise HTTPException(status_code=404, detail="Model profile not found")
    return {
        "id": model_id,
        "name": models[model_id],
        "context_window": 65536,
        "supported_features": ["streaming", "system_prompt", "structured_json"],
        "recommended_for": "Deterministic benchmark reproducibility & local baseline",
    }


@app.get("/api/v1/strategies")
def list_strategies():
    strats = []
    for s_id, s_cls in ALL_STRATEGIES.items():
        s = s_cls()
        strats.append({
            "id": s.strategy_id,
            "name": s.name,
            "description": s.description,
            "is_oracle": s.is_oracle,
        })
    return strats


@app.get("/api/v1/strategies/{strategy_id}")
def get_strategy_info(strategy_id: str):
    if strategy_id not in ALL_STRATEGIES:
        raise HTTPException(status_code=404, detail="Strategy not found")
    s = ALL_STRATEGIES[strategy_id]()
    return {
        "id": s.strategy_id,
        "name": s.name,
        "description": s.description,
        "is_oracle": s.is_oracle,
    }


# -----------------------------------------------------------------------------
# 7. Context Laboratory Live Preview & Retrieval Search
# -----------------------------------------------------------------------------
class ContextPreviewRequest(BaseModel):
    conversation_id: str
    cutoff_pos: int
    question: str
    strategy_id: str
    token_budget: Optional[int] = 4096
    execute_model_id: Optional[str] = None


@app.post("/api/v1/context/preview")
def preview_context(req: ContextPreviewRequest):
    conv = next((c for c in _CONVERSATIONS if c.conversation_id == req.conversation_id), None)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    strategy = get_strategy(req.strategy_id)
    output = strategy.build_context(
        conversation=conv,
        cutoff_pos=req.cutoff_pos,
        question=req.question,
        token_budget=req.token_budget,
    )

    model_prediction = None
    if req.execute_model_id:
        adapter = get_model_adapter(req.execute_model_id)
        m_out = adapter.generate(question=req.question, context=output.constructed_context)
        model_prediction = m_out.model_dump()

    return {
        "strategy_id": output.strategy_id,
        "strategy_name": output.strategy_name,
        "selected_message_ids": [m.message_id for m in output.selected_messages],
        "selected_positions": [m.position for m in output.selected_messages],
        "constructed_context": output.constructed_context,
        "context_token_count": output.context_token_count,
        "retrieved_evidence_ids": output.retrieved_evidence_ids,
        "processing_latency_ms": output.processing_latency_ms,
        "budget_exceeded": output.budget_exceeded,
        "model_output": model_prediction,
    }


class SearchRequest(BaseModel):
    conversation_id: str
    cutoff_pos: int
    query: str
    mode: str = "hybrid"
    top_k: int = 5
    rerank: bool = False


@app.post("/api/v1/retrieval/search")
def run_retrieval_search(req: SearchRequest):
    conv = next((c for c in _CONVERSATIONS if c.conversation_id == req.conversation_id), None)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    engine = RetrievalEngine(conv, cutoff_pos=req.cutoff_pos)
    trace = engine.search(req.query, mode=req.mode, top_k=req.top_k, rerank=req.rerank)
    return trace.model_dump()


# -----------------------------------------------------------------------------
# 8. Experiments Management & Runner
# -----------------------------------------------------------------------------
class CreateExperimentRequest(BaseModel):
    name: str
    model_id: str
    strategy_id: str
    dataset_split: str = "test"
    token_budget: Optional[int] = 4096
    task_categories: List[str] = Field(default_factory=list)
    max_tasks: Optional[int] = None


@app.post("/api/v1/experiments")
def create_and_run_experiment(req: CreateExperimentRequest):
    run_id = f"exp_{int(time.time())}_{req.strategy_id[:8]}"
    cats = [TaskCategory(c) for c in req.task_categories if c in [tc.value for tc in TaskCategory]]

    config = ExperimentConfig(
        run_id=run_id,
        name=req.name,
        benchmark_version="1.0.0",
        dataset_split=req.dataset_split,
        task_categories=cats,
        model_id=req.model_id,
        strategy_id=req.strategy_id,
        token_budget=req.token_budget,
        max_tasks=req.max_tasks,
        status="completed",
    )

    runner = EvaluationRunner(_CONVERSATIONS)
    # Filter tasks by split if requested
    split_tasks = [t for t in _TASKS if not req.dataset_split or t.split == req.dataset_split or req.dataset_split == "all"]
    if not split_tasks:
        split_tasks = _TASKS

    results = runner.run_experiment(config, split_tasks)
    storage.save_experiment(config, results)

    return {
        "run_id": run_id,
        "name": req.name,
        "tasks_evaluated": len(results),
        "status": "completed",
    }


@app.get("/api/v1/experiments")
def list_experiments():
    return storage.list_experiments()


@app.get("/api/v1/experiments/{run_id}")
def get_experiment(run_id: str):
    experiments = storage.list_experiments()
    exp = next((e for e in experiments if e["run_id"] == run_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    results = storage.get_experiment_results(run_id)

    # Compute overall score and breakdown
    scores = [r.score_components.get("primary_score", 0.0) for r in results]
    avg_score = sum(scores) / len(scores) if scores else 0.0

    return {
        "experiment": exp,
        "summary": {
            "total_tasks": len(results),
            "mean_primary_score": round(avg_score, 4),
            "failures_count": sum(1 for r in results if r.error_type is not None),
        },
        "results_count": len(results),
    }


@app.get("/api/v1/experiments/{run_id}/results")
def get_experiment_results(run_id: str):
    return storage.get_experiment_results(run_id)


# -----------------------------------------------------------------------------
# 9. Advanced Analytics & Visualizations Endpoints
# -----------------------------------------------------------------------------
@app.get("/api/v1/analytics/retention-matrix")
def get_retention_matrix():
    """
    Data powering the signature Context Retention Matrix heatmap:
    Rows = Tasks (sorted by category/difficulty)
    Columns = Models / Strategies
    Cells = Evaluation result status (correct, partial, incorrect, abstained)
    """
    experiments = storage.list_experiments()
    columns = []
    matrix = []

    # Map of run_id to results
    runs_data = {}
    for exp in experiments[:6]:
        r_list = storage.get_experiment_results(exp["run_id"])
        if r_list:
            col_id = f"{exp['strategy_id']}_{exp['model_id']}"
            runs_data[col_id] = {r.task_id: r for r in r_list}
            columns.append({
                "column_id": col_id,
                "strategy_id": exp["strategy_id"],
                "model_id": exp["model_id"],
                "name": f"{exp['strategy_id']} ({exp['model_id']})",
            })

    for task in _TASKS:
        row = {
            "task_id": task.task_id,
            "task_type": task.task_type.value,
            "question": task.question,
            "difficulty": task.difficulty.value,
            "context_cutoff": task.context_cutoff,
            "cells": {},
        }
        for col in columns:
            cid = col["column_id"]
            res = runs_data.get(cid, {}).get(task.task_id)
            if res:
                score = res.score_components.get("primary_score", 0.0)
                status = "correct" if score >= 0.9 else "partial" if score >= 0.5 else "incorrect"
                if not task.answerable and "not mentioned" in res.prediction.lower():
                    status = "abstained_correct"
                row["cells"][cid] = {
                    "score": score,
                    "status": status,
                    "prediction": res.prediction,
                    "error_type": res.error_type,
                    "latency_ms": res.latency_ms,
                }
            else:
                row["cells"][cid] = {"score": None, "status": "not_evaluated"}
        matrix.append(row)

    return {"columns": columns, "rows": matrix}


@app.get("/api/v1/analytics/evidence-distance")
def get_evidence_distance_analytics():
    """
    Data powering the signature Evidence Distance Observatory:
    Plots accuracy vs message distance (distance between evidence turn and question turn).
    """
    experiments = storage.list_experiments()
    curves = []

    for exp in experiments[:4]:
        results = storage.get_experiment_results(exp["run_id"])
        if not results:
            continue

        distance_buckets = {"1-5": [], "6-15": [], "16-30": [], "30+": []}
        for r in results:
            task = next((t for t in _TASKS if t.task_id == r.task_id), None)
            if not task or not task.evidence_message_ids:
                continue

            # Calculate distance
            conv = next((c for c in _CONVERSATIONS if c.conversation_id == task.conversation_id), None)
            if not conv:
                continue
            ev_pos = min([m.position for m in conv.messages if m.message_id in task.evidence_message_ids], default=0)
            dist = max(1, task.context_cutoff - ev_pos)

            bucket = "1-5" if dist <= 5 else "6-15" if dist <= 15 else "16-30" if dist <= 30 else "30+"
            score = r.score_components.get("primary_score", 0.0)
            distance_buckets[bucket].append(score)

        points = []
        for b_name, b_scores in distance_buckets.items():
            avg = sum(b_scores) / len(b_scores) if b_scores else 0.0
            points.append({"bucket": b_name, "accuracy": round(avg, 3), "sample_size": len(b_scores)})

        curves.append({
            "strategy_id": exp["strategy_id"],
            "model_id": exp["model_id"],
            "points": points,
        })

    return {"curves": curves}


@app.get("/api/v1/analytics/topic-river")
def get_topic_river_data(conversation_id: Optional[str] = None):
    """
    Data powering the signature Topic River visualization:
    Maps message positions and topic intensity over conversational turns.
    """
    conv = _CONVERSATIONS[0]
    if conversation_id:
        c_match = next((c for c in _CONVERSATIONS if c.conversation_id == conversation_id), None)
        if c_match:
            conv = c_match

    timeline = []
    for m in conv.messages:
        entry = {"position": m.position, "role": m.role.value, "tokens": m.token_counts.get("approx", 20)}
        for t in conv.topics:
            # Active in topic
            is_active = 1.0 if (t.start_message_pos <= m.position <= t.end_message_pos) else 0.0
            entry[t.topic_id] = is_active
        timeline.append(entry)

    return {
        "conversation_id": conv.conversation_id,
        "topics": [{"id": t.topic_id, "title": t.title} for t in conv.topics],
        "timeline": timeline,
    }


@app.get("/api/v1/analytics/failures")
def get_failure_analytics():
    """
    Data powering the Failure Analysis Observatory:
    Distribution of error types across completed experiments.
    """
    experiments = storage.list_experiments()
    failure_counts: Dict[str, int] = {}
    failed_items = []

    for exp in experiments:
        results = storage.get_experiment_results(exp["run_id"])
        for r in results:
            if r.error_type:
                failure_counts[r.error_type] = failure_counts.get(r.error_type, 0) + 1
                task = next((t for t in _TASKS if t.task_id == r.task_id), None)
                if task and len(failed_items) < 20:
                    failed_items.append({
                        "result_id": r.result_id,
                        "task_id": r.task_id,
                        "strategy_id": r.strategy_id,
                        "model_id": r.model_id,
                        "error_type": r.error_type,
                        "question": task.question,
                        "reference_answer": task.reference_answer,
                        "prediction": r.prediction,
                        "presented_context_hash": r.presented_context_hash,
                    })

    return {
        "total_failures": sum(failure_counts.values()),
        "failure_distribution": failure_counts,
        "sample_failures": failed_items,
    }


# -----------------------------------------------------------------------------
# 10. Experiment Comparison Workbench
# -----------------------------------------------------------------------------
class CompareRequest(BaseModel):
    run_id_a: str
    run_id_b: str


@app.post("/api/v1/compare")
def compare_experiments(req: CompareRequest):
    results_a = {r.task_id: r for r in storage.get_experiment_results(req.run_id_a)}
    results_b = {r.task_id: r for r in storage.get_experiment_results(req.run_id_b)}

    common_tasks = set(results_a.keys()).intersection(set(results_b.keys()))
    if not common_tasks:
        raise HTTPException(status_code=400, detail="No common tasks found between experiments")

    scores_a = {tid: results_a[tid].score_components.get("primary_score", 0.0) for tid in common_tasks}
    scores_b = {tid: results_b[tid].score_components.get("primary_score", 0.0) for tid in common_tasks}

    diff_stats = paired_bootstrap_difference(scores_a, scores_b)

    wins_a = 0
    wins_b = 0
    ties = 0
    task_comparisons = []

    for tid in sorted(list(common_tasks)):
        sa = scores_a[tid]
        sb = scores_b[tid]
        if sa > sb:
            wins_a += 1
        elif sb > sa:
            wins_b += 1
        else:
            ties += 1

        task = next((t for t in _TASKS if t.task_id == tid), None)
        task_comparisons.append({
            "task_id": tid,
            "question": task.question if task else "",
            "category": task.task_type.value if task else "",
            "score_a": sa,
            "score_b": sb,
            "diff": round(sa - sb, 4),
            "prediction_a": results_a[tid].prediction,
            "prediction_b": results_b[tid].prediction,
        })

    return {
        "run_id_a": req.run_id_a,
        "run_id_b": req.run_id_b,
        "matched_tasks_count": len(common_tasks),
        "wins_a": wins_a,
        "wins_b": wins_b,
        "ties": ties,
        "statistical_test": diff_stats,
        "task_breakdown": task_comparisons,
    }


# -----------------------------------------------------------------------------
# 11. Benchmark Downloads & Manifest Export
# -----------------------------------------------------------------------------
@app.get("/api/v1/exports")
def get_benchmark_export_manifest():
    return {
        "benchmark_name": "LongContext-Eval",
        "version": "1.0.0",
        "tagline": "Understanding conversations beyond the context window.",
        "splits": ["train", "dev", "test"],
        "export_formats": ["JSON", "JSONL", "Parquet"],
        "schema_version": "1.0.0",
        "files": [
            {"name": "conversations.json", "path": "data/fixtures/conversations.json", "type": "conversations"},
            {"name": "benchmark_tasks.json", "path": "data/fixtures/benchmark_tasks.json", "type": "benchmark_tasks"},
            {"name": "methodology.md", "path": "docs/methodology.md", "type": "documentation"},
            {"name": "citation.cff", "path": "citation.cff", "type": "citation"},
        ],
    }
