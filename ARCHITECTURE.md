# ARCHITECTURE.md — System Architecture & Data Flow

This document details the software architecture, analytical pipelines, and storage engines of LongContext-Eval.

## Monorepo Layout

- `apps/web`: Next.js 15 App Router web application providing the research observatory, Context Laboratory, Conversation Memory Map, and statistical leaderboards.
- `apps/api`: FastAPI analytical backend exposing strongly-typed REST endpoints, DuckDB analytical query execution, and experiment execution routines.
- `packages/shared`: Strongly-typed Pydantic schemas shared across data pipelines, API, and evaluation runners.
- `packages/datasets`: Multi-stage ingestion, pattern-based and secret privacy redaction, MinHash/Jaccard deduplication, and stratified bucket sampling.
- `packages/retrieval`: Sliding-window and turn-level chunking, lexical BM25 Okapi search, dense subword vector search, and hybrid Reciprocal Rank Fusion (RRF).
- `packages/context-management`: 16 context strategies implementing token budget enforcement, executive summarization, and structured memory tables.
- `packages/model-adapters`: Inference abstraction supporting local deterministic evaluation, OpenAI/vLLM endpoints, and HuggingFace pipelines.
- `packages/metrics`: Scientific scoring library computing Exact Match, Normalized EM, Token F1, Retrieval Recall/Precision/MRR/nDCG/Noise, Kendall's tau, and Clustered Bootstrap Confidence Intervals.

## Storage Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   Data Tier Layout                     │
├──────────────────────────┬─────────────────────────────┤
│ Storage Engine           │ Responsibilities            │
├──────────────────────────┼─────────────────────────────┤
│ Parquet / DuckDB         │ Immutable benchmark data,   │
│                          │ experiment evaluation logs, │
│                          │ multi-dimensional filtering │
├──────────────────────────┼─────────────────────────────┤
│ SQLite (metadata.db)     │ Mutable experiment records, │
│                          │ annotation review workflows │
├──────────────────────────┼─────────────────────────────┤
│ JSON / JSONL Fixtures    │ Reproducible benchmark runs │
└──────────────────────────┴─────────────────────────────┘
```
