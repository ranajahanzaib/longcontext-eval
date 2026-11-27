import pytest
from fastapi.testclient import TestClient
from longcontext.api.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_api_health_endpoint(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["loaded_conversations"] > 0
    assert data["loaded_tasks"] > 0


def test_api_overview_endpoint(client):
    response = client.get("/api/v1/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["eligible_conversations"] > 0
    assert data["approved_evaluation_tasks"] > 0
    assert len(data["task_categories"]) == 7
    assert len(data["evaluated_strategies"]) >= 16


def test_api_strategies_endpoint(client):
    response = client.get("/api/v1/strategies")
    assert response.status_code == 200
    strategies = response.json()
    assert len(strategies) >= 16
    strategy_ids = [s["id"] for s in strategies]
    assert "hybrid_retrieval" in strategy_ids
    assert "bm25" in strategy_ids
    assert "oracle_evidence" in strategy_ids


def test_api_models_endpoint(client):
    response = client.get("/api/v1/models")
    assert response.status_code == 200
    models = response.json()
    assert len(models) >= 1
    model_ids = [m["id"] for m in models]
    assert "deterministic-eval-v1" in model_ids


def test_api_leaderboard_endpoint(client):
    response = client.get("/api/v1/leaderboard")
    assert response.status_code == 200
    leaderboard = response.json()
    assert "track" in leaderboard
    assert "rankings" in leaderboard
    assert leaderboard["total_ranked"] >= 0
    assert len(leaderboard["rankings"]) > 0
