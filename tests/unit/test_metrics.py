import pytest
from longcontext.metrics.scientific import (
    compute_exact_match,
    compute_normalized_exact_match,
    compute_token_f1,
    compute_retrieval_metrics,
    compute_temporal_pairwise_accuracy,
    compute_abstention_score,
)
from longcontext.metrics.stats import (
    conversation_clustered_bootstrap_ci,
    paired_bootstrap_difference,
)


def test_normalized_exact_match():
    pred = "PostgreSQL 16 with TimescaleDB."
    truth = "PostgreSQL 16 with TimescaleDB and Row-Level Security"
    accepted = ["PostgreSQL 16 with TimescaleDB", "Postgres 16"]

    assert compute_normalized_exact_match(pred, truth, accepted) == 1.0


def test_token_f1():
    pred = "The target device fleet is 100,000 IoT devices."
    truth = "100,000 IoT devices"
    p, r, f1 = compute_token_f1(pred, truth)
    assert r == 1.0
    assert f1 >= 0.6


def test_retrieval_metrics():
    retrieved = ["m010", "m002", "m014", "m020"]
    required = ["m002", "m014"]
    metrics = compute_retrieval_metrics(retrieved, required, top_k=3)

    assert metrics["recall_at_k"] == 1.0
    assert metrics["complete_evidence_coverage"] == 1.0
    assert metrics["mrr"] == 0.5  # First hit at rank 2 -> 1/2


def test_temporal_pairwise_accuracy():
    ground_truth = ["Alpha", "Beta", "Gamma", "Delta"]
    pred = ["Alpha", "Beta", "Delta", "Gamma"]  # 1 pair inverted out of 6
    acc = compute_temporal_pairwise_accuracy(pred, ground_truth)
    assert 0.8 <= acc < 1.0


def test_abstention_score():
    # Answerable task: model gives answer -> 1.0
    assert compute_abstention_score("The deadline is November 15.", answerable=True) == 1.0
    # Unanswerable task: model states not mentioned -> 1.0
    assert compute_abstention_score("The conversation does not mention any backup server.", answerable=False) == 1.0
    # Unanswerable task: model hallucinates answer -> 0.0
    assert compute_abstention_score("The backup server is 192.168.1.10.", answerable=False) == 0.0


def test_clustered_bootstrap_ci():
    by_conv = {
        "conv_1": [1.0, 1.0, 0.8],
        "conv_2": [0.9, 0.7],
        "conv_3": [0.6, 0.5, 0.8],
    }
    mean_val, ci_low, ci_high = conversation_clustered_bootstrap_ci(by_conv, n_bootstrap=100)
    assert 0.5 <= ci_low <= mean_val <= ci_high <= 1.0
