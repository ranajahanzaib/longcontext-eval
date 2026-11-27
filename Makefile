.PHONY: setup dev demo test lint build evaluate-demo doctor clean

setup:
	uv venv --python 3.12 .venv
	uv pip install -e ".[dev]"
	pnpm install

dev:
	@echo "Starting LongContext-Eval FastAPI backend and Next.js frontend..."
	.venv/bin/uvicorn longcontext.api.main:app --host 0.0.0.0 --port 8000 --reload & \
	pnpm --filter web dev

demo:
	.venv/bin/longcontext-eval ingest
	.venv/bin/python -c "from longcontext.datasets.fixtures import build_synthetic_fixtures; from longcontext.evaluation.runner import EvaluationRunner; from longcontext.evaluation.persistence import BenchmarkStorage; from longcontext.shared.schemas import ExperimentConfig; c, t = build_synthetic_fixtures(); r = EvaluationRunner(c); s = BenchmarkStorage('data'); cfg = ExperimentConfig(run_id='demo_run', name='Demo Baseline', model_id='deterministic-eval-v1', strategy_id='hybrid_retrieval'); res = r.run_experiment(cfg, t); s.save_experiment(cfg, res); print('Demo benchmark populated!')"

evaluate-demo:
	.venv/bin/longcontext-eval evaluate --strategy hybrid_retrieval --model deterministic-eval-v1

test:
	.venv/bin/pytest tests/

doctor:
	.venv/bin/longcontext-eval doctor

lint:
	pnpm --filter web lint || true

build:
	pnpm --filter web build

clean:
	rm -rf .venv node_modules apps/web/node_modules apps/web/.next dist build *.egg-info
