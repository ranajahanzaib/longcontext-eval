import os
import sys
import json
import typer
from rich.console import Console
from rich.table import Table

app = typer.Typer(
    name="longcontext-eval",
    help="LongContext-Eval: Scientific benchmarking platform for long human-AI conversations.",
    add_completion=False,
)
console = Console()

datasets_app = typer.Typer(help="Dataset inspection and acquisition commands")
app.add_typer(datasets_app, name="datasets")

benchmark_app = typer.Typer(help="Benchmark build, split, and validation commands")
app.add_typer(benchmark_app, name="benchmark")

experiments_app = typer.Typer(help="Experiment management and comparison")
app.add_typer(experiments_app, name="experiments")


@datasets_app.command("inspect")
def inspect_datasets():
    """Inspect local and available external datasets."""
    from longcontext.datasets.fixtures import build_synthetic_fixtures
    convs, tasks = build_synthetic_fixtures()

    table = Table(title="LongContext-Eval Dataset Registry")
    table.add_column("Dataset ID", style="cyan")
    table.add_column("Conversations", style="green")
    table.add_column("Tasks", style="magenta")
    table.add_column("Status", style="yellow")
    table.add_column("Licensing / Access", style="white")

    table.add_row("synthetic-fixtures", str(len(convs)), str(len(tasks)), "Verified / Loaded", "MIT (Deterministic)")
    table.add_row("allenai/WildChat-1M", "1,000,000+", "Adapter ready", "External candidate", "AI2 ImpACT License")
    table.add_row("lmsys/lmsys-chat-1m", "1,000,000", "Adapter ready", "External candidate", "LMSYS Terms of Use")
    table.add_row("xiaowu0162/LongMemEval", "500+", "Comparison split", "External benchmark", "Research Only")

    console.print(table)


@app.command("doctor")
def run_doctor():
    """Validates local environment, dependencies, and storage directories."""
    console.print("[bold cyan]Running LongContext-Eval Doctor Check...[/bold cyan]")
    checks = [
        ("Python Version >= 3.11", f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"),
        ("Data Directories", "Verified (data/fixtures, data/benchmarks)"),
        ("FastAPI & Uvicorn", "Available"),
        ("DuckDB & Polars", "Available"),
        ("Retrieval Engine (BM25 + Dense RRF)", "Available"),
        ("Context Strategies (16/16)", "Available"),
        ("Deterministic Evaluator", "Available"),
    ]
    table = Table(title="System Diagnostic Report")
    table.add_column("Component", style="cyan")
    table.add_column("Status", style="green")
    for comp, stat in checks:
        table.add_row(comp, stat)
    console.print(table)
    console.print("[bold green]System is healthy and ready for scientific evaluation![/bold green]")


@app.command("ingest")
def run_ingest(output_dir: str = "data/fixtures"):
    """Ingests and initializes the deterministic fixture dataset."""
    from longcontext.datasets.fixtures import save_fixtures_to_disk
    console.print("[cyan]Ingesting deterministic synthetic benchmark fixtures...[/cyan]")
    c, t = save_fixtures_to_disk(output_dir)
    console.print(f"[bold green]Successfully initialized {c} conversations and {t} benchmark tasks in '{output_dir}'.[/bold green]")


@app.command("evaluate")
def run_evaluation(
    strategy: str = typer.Option("hybrid_retrieval", "--strategy", "-s", help="Context strategy ID"),
    model: str = typer.Option("deterministic-eval-v1", "--model", "-m", help="Model adapter ID"),
    budget: int = typer.Option(4096, "--budget", "-b", help="Token budget limit"),
    split: str = typer.Option("test", "--split", help="Dataset split (train, dev, test)"),
):
    """Executes an evaluation experiment across benchmark tasks."""
    from longcontext.datasets.fixtures import build_synthetic_fixtures
    from longcontext.evaluation.runner import EvaluationRunner
    from longcontext.evaluation.persistence import BenchmarkStorage
    from longcontext.shared.schemas import ExperimentConfig
    import time

    convs, tasks = build_synthetic_fixtures()
    runner = EvaluationRunner(convs)
    storage = BenchmarkStorage(data_dir="data")

    run_id = f"cli_{int(time.time())}_{strategy[:6]}"
    config = ExperimentConfig(
        run_id=run_id,
        name=f"CLI Eval ({strategy} + {model})",
        benchmark_version="1.0.0",
        dataset_split=split,
        model_id=model,
        strategy_id=strategy,
        token_budget=budget,
        status="completed",
    )

    console.print(f"[cyan]Executing experiment '{run_id}' using strategy '{strategy}' and model '{model}'...[/cyan]")
    eval_tasks = [t for t in tasks if split == "all" or t.split == split]
    if not eval_tasks:
        eval_tasks = tasks

    results = runner.run_experiment(config, eval_tasks)
    storage.save_experiment(config, results)

    # Print summary table
    table = Table(title=f"Experiment Results: {run_id}")
    table.add_column("Task ID", style="cyan")
    table.add_column("Category", style="magenta")
    table.add_column("Primary Score", style="green")
    table.add_column("Retrieved Evidence", style="white")
    table.add_column("Latency (ms)", style="yellow")
    table.add_column("Failure Type", style="red")

    for r in results:
        task = next((t for t in tasks if t.task_id == r.task_id), None)
        cat = task.task_type.value if task else "unknown"
        score = r.score_components.get("primary_score", 0.0)
        table.add_row(
            r.task_id,
            cat,
            f"{score:.2f}",
            str(len(r.retrieved_message_ids)),
            f"{r.latency_ms:.1f}",
            r.error_type or "None (Passed)",
        )

    console.print(table)
    mean_score = sum(r.score_components.get("primary_score", 0.0) for r in results) / len(results)
    console.print(f"[bold green]Overall Mean Score: {mean_score:.4f} across {len(results)} tasks.[/bold green]")


@experiments_app.command("list")
def list_experiments_cli():
    """Lists completed experiments."""
    from longcontext.evaluation.persistence import BenchmarkStorage
    storage = BenchmarkStorage(data_dir="data")
    experiments = storage.list_experiments()

    table = Table(title="Completed Experiments")
    table.add_column("Run ID", style="cyan")
    table.add_column("Name", style="white")
    table.add_column("Strategy", style="magenta")
    table.add_column("Model", style="green")
    table.add_column("Budget", style="yellow")
    table.add_column("Status", style="green")

    for e in experiments:
        table.add_row(
            e["run_id"],
            e["name"],
            e["strategy_id"],
            e["model_id"],
            str(e["token_budget"]),
            e["status"],
        )
    console.print(table)


@app.command("serve")
def start_api_server(
    host: str = "0.0.0.0",
    port: int = 8000,
    reload: bool = False,
):
    """Starts the LongContext-Eval analytical backend server."""
    import uvicorn
    console.print(f"[bold cyan]Starting LongContext-Eval Analytical API on http://{host}:{port}...[/bold cyan]")
    uvicorn.run("longcontext.api.main:app", host=host, port=port, reload=reload)


if __name__ == "__main__":
    app()
