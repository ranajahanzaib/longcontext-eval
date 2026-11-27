# Changelog

All notable changes to **LongContext-Eval** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-27

### Added
- **Benchmark Task Taxonomy**: Implemented 7 core task categories: Fact Retrieval, Constraint Tracking, Temporal Ordering, Entity Resolution, Contradiction Detection, Conversation Summarization, and Topic Retrieval.
- **Context-Management Strategies**: 16 context strategies including No Context, Full Context, Recent Window, First and Last, Random Selection, BM25, Dense Vector, Hybrid RRF, MMR, Reranked, Topic-Aware, Hierarchical, Rolling Summary, Summary Plus Retrieval, Structured Memory, and Oracle Evidence.
- **Interactive Visualizations**:
  - Signature **Conversation Memory Map** with interactive message timeline, token length bars, semantic topic bands, and bezier evidence arcs.
  - **Context Retention Matrix** multi-dimensional heatmap.
  - **Evidence Distance Observatory** tracking accuracy degradation over conversational turn distance.
  - **Topic River** streamgraph tracing dialogue topic recurrence.
  - **Failure Analysis Observatory** classifying retrieval omissions vs. reasoning errors.
- **Multi-Track Leaderboard**: Separated tracks for Budget-Constrained (4K/8K tokens), Full-Context, and Diagnostic Oracle references, featuring 95% conversation-clustered bootstrap confidence intervals.
- **Context Laboratory**: Interactive test bench for adjusting token budgets, inspecting selected vs. omitted messages, and running live model evaluations.
- **Data & Ingestion Pipeline**: 15-stage pipeline supporting privacy redaction, MinHash deduplication, stratified sampling, and grouped conversation splitting.
- **Backend & Storage**: High-performance FastAPI REST API paired with DuckDB columnar analytical processing and SQLite metadata persistence.
- **CLI (`longcontext-eval`)**: Terminal interface supporting `doctor`, `ingest`, `evaluate`, and `experiments` commands.
- **Reproducible Research Fixtures**: Deterministic multi-turn engineering and clinical conversation fixtures with ground-truth evidence spans.
