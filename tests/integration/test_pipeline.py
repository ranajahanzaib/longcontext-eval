import pytest
from longcontext.datasets.fixtures import build_synthetic_fixtures
from longcontext.evaluation.runner import EvaluationRunner
from longcontext.shared.schemas import ExperimentConfig, TaskCategory


def test_full_evaluation_pipeline_run():
    convs, tasks = build_synthetic_fixtures()
    runner = EvaluationRunner(convs)

    config = ExperimentConfig(
        run_id="test_pipeline_run",
        name="Integration Test Run",
        benchmark_version="1.0.0",
        dataset_split="test",
        model_id="deterministic-eval-v1",
        strategy_id="hybrid_retrieval",
        token_budget=4096,
        max_tasks=3,
        status="completed",
    )

    results = runner.run_experiment(config, tasks)
    assert len(results) == 3
    for r in results:
        assert r.run_id == "test_pipeline_run"
        assert r.status == "completed"
        assert "primary_score" in r.score_components
        assert r.latency_ms > 0
