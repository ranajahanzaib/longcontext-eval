import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function BenchmarkTaxonomyPage() {
  const taxonomy = [
    {
      id: "fact_retrieval",
      name: "Task 01 — Fact Retrieval",
      description:
        "Evaluate whether a system can recover isolated pieces of information mentioned earlier across long distractor discussions.",
      metrics:
        "Exact Match, Normalized EM, Token F1, Evidence Retrieval Recall@K, Evidence Distance",
      example:
        "Kickoff device fleet size specified at turn 0 and queried 35 turns later.",
    },
    {
      id: "constraint_tracking",
      name: "Task 02 — Constraint Tracking",
      description:
        "Evaluate whether a system preserves evolving user requirements, distinguishing active constraints from superseded choices.",
      metrics:
        "Active Constraint Recall, Superseded Rejection Rate, Constraint F1",
      example:
        "Cancelling MongoDB in favor of PostgreSQL 16 with TimescaleDB and Row-Level Security.",
    },
    {
      id: "temporal_ordering",
      name: "Task 03 — Temporal Ordering",
      description:
        "Reconstruct chronological event sequences accounting for relative dates, before-and-after relationships, and rescheduled milestones.",
      metrics:
        "Pairwise Ordering Accuracy, Exact Sequence Match, Kendall's Tau",
      example:
        "Rescheduling penetration test to Dec 5 and production launch to Dec 18 after an audit conflict.",
    },
    {
      id: "entity_resolution",
      name: "Task 04 — Entity Resolution",
      description:
        "Correctly disambiguate references, pronouns, aliases, project codes, and ambiguous terminology across distant turns.",
      metrics: "Entity Identification Accuracy, Mention Resolution, Span F1",
      example:
        "Resolving 'primary worker' to ARM Cortex-M4 edge microcontroller rather than K8s ingest pod.",
    },
    {
      id: "contradiction_detection",
      name: "Task 05 — Contradiction Detection",
      description:
        "Distinguish legitimate explicit updates and preference changes from unresolved contradictions and conflicts.",
      metrics:
        "Classification Accuracy, Macro F1, False-Positive Contradiction Rate",
      example:
        "Classifying the $4,500 to $8,000 budget increase as an explicit venture grant update rather than a contradiction.",
    },
    {
      id: "conversation_summarization",
      name: "Task 06 — Conversation Summarization",
      description:
        "Evaluate preservation of atomic information units, decisions, active requirements, and action items from long dialogues.",
      metrics:
        "Important Fact Coverage, Decision Coverage, Constraint Retention, Redundancy Ratio",
      example:
        "Producing an executive decision summary covering storage, protocol, edge compression, and hosting.",
    },
    {
      id: "topic_retrieval",
      name: "Task 07 — Topic Retrieval",
      description:
        "Locate earlier thematic discussions, topic boundaries, and re-entry points after intervening conversations.",
      metrics: "Recall@K, Precision@K, Segment-Level Overlap, MRR, nDCG",
      example:
        "Locating message range for microcontroller payload compression and memory constraints.",
    },
  ];

  return (
    <div className="flex flex-col gap-8 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Benchmark Task Taxonomy
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Seven scientifically grounded evaluation categories designed for
            long-conversation challenges.
          </p>
        </div>
        <Link
          href="/benchmark/tasks"
          className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm self-start sm:self-auto"
        >
          <span>Explore All Benchmark Tasks</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {taxonomy.map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                {t.name}
              </h3>
              <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-[var(--border)]">
                {t.id}
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t.description}
            </p>

            <div className="rounded-lg bg-[var(--surface-elevated)] p-3 text-[11px] font-mono text-[var(--text-secondary)] border border-[var(--border)] mt-auto flex flex-col gap-1.5">
              <div>
                <strong className="text-[var(--text-primary)]">
                  Scientific Metrics:
                </strong>{" "}
                {t.metrics}
              </div>
              <div>
                <strong className="text-amber-400">Benchmark Example:</strong>{" "}
                {t.example}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
