# Context-Management Strategies

LongContext-Eval provides implementations for 16 context strategies:

| Strategy                 | Algorithmic Mechanism                              |
| ------------------------ | -------------------------------------------------- |
| `no_context`             | Ablation baseline; question only                   |
| `full_context`           | Unmodified conversation prefix                     |
| `recent_window`          | Most recent messages within token budget           |
| `first_and_last`         | 50% early setup, 50% recent context                |
| `random_selection`       | Random turn sampling baseline                      |
| `bm25`                   | Lexical BM25 Okapi term matching                   |
| `dense_retrieval`        | Dense semantic vector cosine similarity            |
| `hybrid_retrieval`       | Lexical + Dense Reciprocal Rank Fusion (RRF)       |
| `mmr_retrieval`          | Maximal Marginal Relevance (relevance + diversity) |
| `reranked_retrieval`     | Hybrid candidates + cross-encoder re-scoring       |
| `topic_aware`            | Coherent topic segment clustering                  |
| `hierarchical`           | Table-of-contents summary + targeted turns         |
| `rolling_summary`        | Incremental dialogue state compression             |
| `summary_plus_retrieval` | Executive summary + top retrieved turns            |
| `structured_memory`      | Explicit constraint and entity state tables        |
| `oracle_evidence`        | Ground-truth diagnostic upper bound reference      |
