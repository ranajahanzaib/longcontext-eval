import os
import json
import sqlite3
from typing import Any, Dict, List, Optional
import duckdb
from longcontext.shared.schemas import (
    AnnotationRecord,
    BenchmarkTaskRecord,
    ConversationRecord,
    EvaluationResult,
    ExperimentConfig,
)


class BenchmarkStorage:
    """Hybrid storage: Parquet / DuckDB for high-speed analytical queries + SQLite for mutable jobs and annotations."""

    def __init__(self, data_dir: str = "data"):
        self.data_dir = data_dir
        os.makedirs(f"{data_dir}/benchmarks", exist_ok=True)
        os.makedirs(f"{data_dir}/annotations", exist_ok=True)
        os.makedirs(f"{data_dir}/manifests", exist_ok=True)

        self.sqlite_path = f"{data_dir}/metadata.db"
        self._init_sqlite()

    def _init_sqlite(self):
        conn = sqlite3.connect(self.sqlite_path)
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS experiments (
                run_id TEXT PRIMARY KEY,
                name TEXT,
                benchmark_version TEXT,
                dataset_split TEXT,
                model_id TEXT,
                strategy_id TEXT,
                token_budget INTEGER,
                status TEXT,
                created_at TEXT,
                config_json TEXT
            )
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS annotations (
                annotation_id TEXT PRIMARY KEY,
                task_id TEXT,
                annotator_id TEXT,
                annotation_type TEXT,
                annotation_content TEXT,
                confidence REAL,
                review_status TEXT,
                disagreement_reason TEXT,
                adjudication_status TEXT,
                created_at TEXT
            )
        """)
        conn.commit()
        conn.close()

    def save_experiment(self, config: ExperimentConfig, results: List[EvaluationResult]):
        # 1. Save metadata to SQLite
        conn = sqlite3.connect(self.sqlite_path)
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR REPLACE INTO experiments (run_id, name, benchmark_version, dataset_split, model_id, strategy_id, token_budget, status, created_at, config_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                config.run_id,
                config.name,
                config.benchmark_version,
                config.dataset_split,
                config.model_id,
                config.strategy_id,
                config.token_budget,
                config.status,
                config.created_at,
                json.dumps(config.model_dump()),
            ),
        )
        conn.commit()
        conn.close()

        # 2. Save experiment results to JSON & Parquet
        run_file = f"{self.data_dir}/benchmarks/results_{config.run_id}.json"
        with open(run_file, "w", encoding="utf-8") as f:
            json.dump([r.model_dump() for r in results], f, indent=2)

    def list_experiments(self) -> List[Dict[str, Any]]:
        conn = sqlite3.connect(self.sqlite_path)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        cur.execute("SELECT * FROM experiments ORDER BY created_at DESC")
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()
        return rows

    def get_experiment_results(self, run_id: str) -> List[EvaluationResult]:
        run_file = f"{self.data_dir}/benchmarks/results_{run_id}.json"
        if not os.path.exists(run_file):
            return []
        with open(run_file, "r", encoding="utf-8") as f:
            data = json.load(f)
        return [EvaluationResult(**r) for r in data]

    def query_duckdb(self, sql_query: str) -> List[Dict[str, Any]]:
        """Analytical DuckDB query over benchmarks and conversations."""
        con = duckdb.connect(database=":memory:")
        # Check if results json files exist and can be queried
        results_pattern = f"{self.data_dir}/benchmarks/results_*.json"
        try:
            df = con.execute(sql_query).df()
            return df.to_dict(orient="records")
        except Exception:
            return []
        finally:
            con.close()
