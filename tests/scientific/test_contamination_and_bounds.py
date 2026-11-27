import pytest
from longcontext.datasets.fixtures import build_synthetic_fixtures
from longcontext.datasets.splits import create_grouped_splits
from longcontext.context_management.strategies import get_strategy
from longcontext.retrieval.engine import RetrievalEngine


def test_grouped_splitting_prevents_leakage():
    convs, tasks = build_synthetic_fixtures()
    train, dev, test = create_grouped_splits(tasks, train_ratio=0.5, dev_ratio=0.25, test_ratio=0.25)

    train_convs = {t.conversation_id for t in train}
    dev_convs = {t.conversation_id for t in dev}
    test_convs = {t.conversation_id for t in test}

    # Strict mutual exclusivity: conversations must never cross splits
    assert len(train_convs.intersection(dev_convs)) == 0
    assert len(train_convs.intersection(test_convs)) == 0
    assert len(dev_convs.intersection(test_convs)) == 0


def test_prefix_bounded_retrieval_masks_future():
    convs, tasks = build_synthetic_fixtures()
    conv = convs[0]  # Project Aether (48 messages)
    cutoff = 10

    engine = RetrievalEngine(conv, cutoff_pos=cutoff)
    assert len(engine.eligible_messages) == cutoff + 1
    # Check that every eligible message position is <= cutoff
    for m in engine.eligible_messages:
        assert m.position <= cutoff

    # Search for an event occurring later at message 26 ("Nova cluster chaos")
    trace = engine.search("Nova cluster chaos test", mode="hybrid", top_k=10)
    for res in trace.results:
        for mid in res.message_ids:
            msg = next((m for m in conv.messages if m.message_id == mid), None)
            assert msg is not None
            assert msg.position <= cutoff, f"Leakage: message {msg.position} > cutoff {cutoff} retrieved!"


def test_full_context_budget_overflow_flag():
    convs, tasks = build_synthetic_fixtures()
    conv = convs[0]
    strat = get_strategy("full_context")

    # With a small budget (50 tokens), budget_exceeded must be True, but truncated must be False (never silent truncation)
    out = strat.build_context(conv, cutoff_pos=30, question="Test question", token_budget=50)
    assert out.budget_exceeded is True
    assert out.truncated is False
