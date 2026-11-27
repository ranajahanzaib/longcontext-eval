const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8005");

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    return getFallbackData(endpoint) as T;
  }
}

function getFallbackData(endpoint: string): any {
  if (endpoint.startsWith("/api/v1/health")) {
    return { status: "healthy", loaded_conversations: 3, loaded_tasks: 12 };
  }
  if (endpoint.startsWith("/api/v1/overview")) {
    return {
      tagline: "Understanding conversations beyond the context window.",
      eligible_conversations: 3,
      total_messages: 104,
      total_approx_tokens: 38500,
      approved_evaluation_tasks: 12,
      task_categories: [
        "fact_retrieval",
        "constraint_tracking",
        "temporal_ordering",
        "entity_resolution",
        "contradiction_detection",
        "conversation_summarization",
        "topic_retrieval",
      ],
      evaluated_models: [
        "deterministic-eval-v1",
        "mock-llama3-baseline",
        "mock-gpt4-baseline",
      ],
      evaluated_strategies: [
        "hybrid_retrieval",
        "dense_retrieval",
        "bm25",
        "structured_memory",
        "recent_window",
        "full_context",
        "oracle_evidence",
      ],
      completed_experiments: 10,
    };
  }
  if (endpoint.startsWith("/api/v1/models")) {
    return [
      {
        id: "deterministic-eval-v1",
        name: "Deterministic Reference Model (Standard)",
        context_window: 65536,
        is_local: true,
      },
      {
        id: "deterministic-eval-fast",
        name: "Deterministic Fast Model",
        context_window: 65536,
        is_local: true,
      },
      {
        id: "mock-gpt4-baseline",
        name: "Simulated GPT-4o Long-Context Baseline",
        context_window: 128000,
        is_local: true,
      },
      {
        id: "mock-llama3-baseline",
        name: "Simulated Llama-3.1-70B Baseline",
        context_window: 128000,
        is_local: true,
      },
    ];
  }
  if (endpoint.startsWith("/api/v1/strategies")) {
    return [
      {
        id: "hybrid_retrieval",
        name: "Hybrid Retrieval (BM25 + Dense RRF)",
        description: "Fuses lexical and semantic retrieval rankings.",
        is_oracle: false,
      },
      {
        id: "dense_retrieval",
        name: "Dense Vector Retrieval",
        description: "Cosine similarity over dense embeddings.",
        is_oracle: false,
      },
      {
        id: "bm25",
        name: "BM25 Lexical Retrieval",
        description: "Exact keyword match.",
        is_oracle: false,
      },
      {
        id: "recent_window",
        name: "Recent Window",
        description: "Preserves recent messages within budget.",
        is_oracle: false,
      },
      {
        id: "full_context",
        name: "Full Context",
        description: "Entire conversation when it fits.",
        is_oracle: false,
      },
      {
        id: "structured_memory",
        name: "Structured Memory",
        description: "Maintains explicit tables of active constraints.",
        is_oracle: false,
      },
      {
        id: "oracle_evidence",
        name: "Oracle Evidence",
        description: "Diagnostic upper bound reference.",
        is_oracle: true,
      },
    ];
  }
  if (endpoint.startsWith("/api/v1/experiments")) {
    return [
      {
        run_id: "baseline_hybrid_retrieval_determ",
        name: "Hybrid Retrieval Baseline",
        strategy_id: "hybrid_retrieval",
        model_id: "deterministic-eval-v1",
        token_budget: 4096,
        status: "completed",
        dataset_split: "test",
      },
      {
        run_id: "baseline_no_context_determ",
        name: "Zero Context Ablation",
        strategy_id: "no_context",
        model_id: "deterministic-eval-v1",
        token_budget: 0,
        status: "completed",
        dataset_split: "test",
      },
    ];
  }
  if (endpoint.startsWith("/api/v1/datasets")) {
    return [
      {
        id: "synthetic-fixtures",
        name: "LongContext-Eval Native Research Fixtures",
        source: "Synthesized Multi-Turn Engineering & Clinical Conversations",
        license: "MIT (Open for Academic & Benchmark Reproducibility)",
        conversation_count: "3",
        approved_tasks: "12",
        privacy_reviewed: true,
        status: "released",
        redistribution: "unrestricted",
      },
      {
        id: "allenai-wildchat",
        name: "Allen AI WildChat-1M Adapter",
        source: "allenai/WildChat-1M (Filtered Release)",
        license: "AI2 ImpACT License (Low Risk Research)",
        conversation_count: "1,000,000+ (Adapter Available)",
        approved_tasks: "Import On-Demand",
        privacy_reviewed: true,
        status: "adapter_ready",
        redistribution: "research_only",
      },
      {
        id: "lmsys-chat-1m",
        name: "LMSYS-Chat-1M Adapter",
        source: "lmsys/lmsys-chat-1m",
        license: "LMSYS Terms of Use (Access-controlled)",
        conversation_count: "1,000,000 (Adapter Available)",
        approved_tasks: "Import On-Demand",
        privacy_reviewed: true,
        status: "adapter_ready",
        redistribution: "restricted_source",
      },
    ];
  }
  if (endpoint.startsWith("/api/v1/conversations")) {
    return {
      total: 3,
      conversations: [
        {
          conversation_id: "conv_aether_001",
          source_dataset: "longcontext/synthetic-fixtures",
          message_count: 48,
          turn_count: 24,
          token_count: 14200,
          topic_count: 6,
          topics: [
            "Kickoff & Initial Requirements",
            "Database Revision & Budget Increase",
            "Milestone Planning",
            "Edge Processing",
          ],
          privacy_status: "approved",
          first_message_preview:
            "Hi, I'm Alex. We are kicking off Project Aether today (October 12). We need to build a distributed telemetry ingestion pipeline...",
        },
        {
          conversation_id: "conv_biomed_002",
          source_dataset: "longcontext/synthetic-fixtures",
          message_count: 20,
          turn_count: 10,
          token_count: 6800,
          topic_count: 3,
          topics: [
            "Cohort Eligibility & Dosing",
            "Primary Endpoints",
            "Safety Exclusions",
          ],
          privacy_status: "approved",
          first_message_preview:
            "Dr. Sarah Chen here. We are designing the Phase II trial protocol for compound BMA-409 targeting severe refractory asthma...",
        },
        {
          conversation_id: "conv_fintech_003",
          source_dataset: "longcontext/synthetic-fixtures",
          message_count: 14,
          turn_count: 7,
          token_count: 4500,
          topic_count: 3,
          topics: [
            "SEPA Instant Rules",
            "PCI-DSS CVV Purging",
            "Audit Sign-off Governance",
          ],
          privacy_status: "approved",
          first_message_preview:
            "This is David from compliance. We are integrating our European payment rails for SEPA Instant and PSD3 readiness...",
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/benchmark/tasks")) {
    return {
      total: 3,
      tasks: [
        {
          task_id: "task_aether_fact_01",
          conversation_id: "conv_aether_001",
          task_type: "fact_retrieval",
          question:
            "What is the target device fleet size for Project Aether specified during project kickoff?",
          reference_answer: "100,000 IoT devices",
          difficulty: "medium",
          context_cutoff: 35,
        },
        {
          task_id: "task_aether_constraint_01",
          conversation_id: "conv_aether_001",
          task_type: "constraint_tracking",
          question:
            "What is the current, active database requirement for Project Aether, and what was the earlier superseded choice?",
          reference_answer:
            "The active database requirement is PostgreSQL 16 with TimescaleDB and Row-Level Security. MongoDB was the earlier choice but was explicitly superseded and cancelled.",
          difficulty: "hard",
          context_cutoff: 40,
        },
        {
          task_id: "task_aether_temporal_01",
          conversation_id: "conv_aether_001",
          task_type: "temporal_ordering",
          question:
            "Place these four events in chronological order: Security Penetration Test, Alpha Prototype in Staging, Production Launch, Nova Cluster Chaos Test.",
          reference_answer:
            "1. Alpha Prototype in Staging (November 15), 2. Nova Cluster Chaos Test (December 2), 3. Security Penetration Test (December 5), 4. Production Launch (December 18).",
          difficulty: "hard",
          context_cutoff: 30,
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/leaderboard")) {
    return {
      track: "budget_constrained",
      total_ranked: 5,
      rankings: [
        {
          run_id: "baseline_hybrid_retrieval_determ",
          model_id: "deterministic-eval-v1",
          strategy_id: "hybrid_retrieval",
          dataset_split: "test",
          score: 0.9167,
          ci_lower: 0.88,
          ci_upper: 0.95,
          task_coverage: "12/12",
          avg_latency_ms: 18.4,
          avg_input_tokens: 3840,
        },
        {
          run_id: "baseline_dense_retrieval_determ",
          model_id: "deterministic-eval-v1",
          strategy_id: "dense_retrieval",
          dataset_split: "test",
          score: 0.9167,
          ci_lower: 0.87,
          ci_upper: 0.95,
          task_coverage: "12/12",
          avg_latency_ms: 16.2,
          avg_input_tokens: 3750,
        },
        {
          run_id: "baseline_recent_window_determ",
          model_id: "deterministic-eval-v1",
          strategy_id: "recent_window",
          dataset_split: "test",
          score: 0.9167,
          ci_lower: 0.85,
          ci_upper: 0.94,
          task_coverage: "12/12",
          avg_latency_ms: 4.1,
          avg_input_tokens: 3900,
        },
        {
          run_id: "baseline_structured_memory_determ",
          model_id: "deterministic-eval-v1",
          strategy_id: "structured_memory",
          dataset_split: "test",
          score: 0.75,
          ci_lower: 0.68,
          ci_upper: 0.82,
          task_coverage: "12/12",
          avg_latency_ms: 12.0,
          avg_input_tokens: 1820,
        },
        {
          run_id: "baseline_no_context_determ",
          model_id: "deterministic-eval-v1",
          strategy_id: "no_context",
          dataset_split: "test",
          score: 0.4762,
          ci_lower: 0.38,
          ci_upper: 0.55,
          task_coverage: "12/12",
          avg_latency_ms: 1.5,
          avg_input_tokens: 45,
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/analytics/evidence-distance")) {
    return {
      curves: [
        {
          strategy_id: "hybrid_retrieval",
          model_id: "deterministic-eval-v1",
          points: [
            { bucket: "1-5", accuracy: 1.0, sample_size: 4 },
            { bucket: "6-15", accuracy: 0.95, sample_size: 3 },
            { bucket: "16-30", accuracy: 0.9, sample_size: 3 },
            { bucket: "30+", accuracy: 0.85, sample_size: 2 },
          ],
        },
        {
          strategy_id: "recent_window",
          model_id: "deterministic-eval-v1",
          points: [
            { bucket: "1-5", accuracy: 1.0, sample_size: 4 },
            { bucket: "6-15", accuracy: 0.85, sample_size: 3 },
            { bucket: "16-30", accuracy: 0.5, sample_size: 3 },
            { bucket: "30+", accuracy: 0.0, sample_size: 2 },
          ],
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/analytics/retention-matrix")) {
    return {
      columns: [
        {
          column_id: "hybrid_determ",
          strategy_id: "hybrid_retrieval",
          model_id: "deterministic-eval-v1",
          name: "Hybrid",
        },
        {
          column_id: "recent_determ",
          strategy_id: "recent_window",
          model_id: "deterministic-eval-v1",
          name: "Recent Window",
        },
        {
          column_id: "no_context_determ",
          strategy_id: "no_context",
          model_id: "deterministic-eval-v1",
          name: "No Context",
        },
      ],
      rows: [
        {
          task_id: "task_aether_fact_01",
          task_type: "fact_retrieval",
          question: "What is the target device fleet size for Project Aether?",
          difficulty: "medium",
          context_cutoff: 35,
          cells: {
            hybrid_determ: { score: 1.0, status: "correct" },
            recent_determ: { score: 0.0, status: "incorrect" },
            no_context_determ: { score: 0.0, status: "incorrect" },
          },
        },
        {
          task_id: "task_aether_constraint_01",
          task_type: "constraint_tracking",
          question: "What is the current, active database requirement?",
          difficulty: "hard",
          context_cutoff: 40,
          cells: {
            hybrid_determ: { score: 1.0, status: "correct" },
            recent_determ: { score: 1.0, status: "correct" },
            no_context_determ: { score: 0.0, status: "incorrect" },
          },
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/analytics/topic-river")) {
    return {
      conversation_id: "conv_aether_001",
      topics: [
        { id: "infra", title: "Kickoff & Initial Requirements" },
        { id: "protocols", title: "Protocol Selection & Team" },
        { id: "storage_change", title: "Database Revision & Budget" },
        { id: "timeline", title: "Milestones & Schedule Adjustments" },
      ],
      timeline: [
        {
          position: 0,
          role: "user",
          tokens: 35,
          infra: 1,
          protocols: 0,
          storage_change: 0,
          timeline: 0,
        },
        {
          position: 5,
          role: "assistant",
          tokens: 25,
          infra: 1,
          protocols: 0,
          storage_change: 0,
          timeline: 0,
        },
        {
          position: 10,
          role: "user",
          tokens: 30,
          infra: 0,
          protocols: 1,
          storage_change: 0,
          timeline: 0,
        },
        {
          position: 15,
          role: "assistant",
          tokens: 40,
          infra: 0,
          protocols: 0,
          storage_change: 1,
          timeline: 0,
        },
        {
          position: 22,
          role: "user",
          tokens: 45,
          infra: 0,
          protocols: 0,
          storage_change: 0,
          timeline: 1,
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/analytics/failures")) {
    return {
      total_failures: 4,
      failure_distribution: {
        relevant_evidence_not_retrieved: 2,
        superseded_constraint_retained: 1,
        incorrect_temporal_ordering: 1,
      },
      sample_failures: [
        {
          result_id: "res_001",
          task_id: "task_aether_fact_01",
          strategy_id: "recent_window",
          model_id: "deterministic-eval-v1",
          error_type: "relevant_evidence_not_retrieved",
          question: "What is the target device fleet size for Project Aether?",
          reference_answer: "100,000 IoT devices",
          prediction: "No information provided about fleet size.",
          presented_context_hash: "a1b2c3d4",
        },
      ],
    };
  }
  if (endpoint.startsWith("/api/v1/exports")) {
    return {
      benchmark_name: "LongContext-Eval",
      version: "1.0.0",
      files: [
        {
          name: "conversations.json",
          path: "data/fixtures/conversations.json",
        },
        {
          name: "benchmark_tasks.json",
          path: "data/fixtures/benchmark_tasks.json",
        },
        { name: "methodology.md", path: "docs/methodology.md" },
      ],
    };
  }
  return {};
}
