import { fetchApi } from "@/lib/api";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Compass,
  FlaskConical,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import Link from "next/link";

export default async function HomePage() {
  const overview = await fetchApi<any>("/api/v1/overview");
  const distanceData = await fetchApi<any>(
    "/api/v1/analytics/evidence-distance",
  );

  return (
    <div className="flex flex-col gap-16 py-12 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center gap-6 pt-8 pb-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-mono text-cyan-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          <span>Scientific Long-Conversation Benchmarking Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[var(--text-primary)] max-w-4xl">
          How much of a conversation does AI{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            really understand?
          </span>
        </h1>

        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          {overview.tagline ||
            "Understanding conversations beyond the context window."}{" "}
          Explore how language models retrieve, retain, connect, and reason over
          information distributed across long human-AI interactions.
        </p>

        {/* Hero Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/explore"
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm"
          >
            <Compass className="h-4 w-4" />
            <span>Explore Conversations</span>
          </Link>
          <Link
            href="/lab"
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-cyan-500/40 transition-colors"
          >
            <FlaskConical className="h-4 w-4 text-cyan-400" />
            <span>Open Context Lab</span>
          </Link>
          <Link
            href="/leaderboard"
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>View Leaderboard</span>
          </Link>
        </div>
      </section>

      {/* Research Snapshot Metrics */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-wider">
            Eligible Conversations
          </span>
          <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
            {overview.eligible_conversations}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Multi-topic & evolving requirements
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-wider">
            Approved Tasks
          </span>
          <div className="text-3xl font-bold font-mono text-cyan-400">
            {overview.approved_evaluation_tasks}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Across 7 distinct task categories
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-wider">
            Context Strategies
          </span>
          <div className="text-3xl font-bold font-mono text-violet-400">
            {overview.evaluated_strategies?.length || 16}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Lexical, Dense, Hybrid, Memory, Summary
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-wider">
            Completed Experiments
          </span>
          <div className="text-3xl font-bold font-mono text-emerald-400">
            {overview.completed_experiments || 10}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            100% reproducible baseline runs
          </span>
        </div>
      </section>

      {/* Core Research Capabilities Showcase */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Scientific Investigation Workbenches
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Move beyond generic benchmark leaderboards with rigorous analytical
            observatories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/conversations/conv_aether_001"
            className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 hover:border-cyan-500/50 transition-all shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                <Activity className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="font-semibold text-sm text-[var(--text-primary)]">
              Conversation Memory Map
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Interactive timeline with evidence arcs, token length bars, topic
              segmentation, and synchronized 3-panel transcript investigation.
            </p>
          </Link>

          <Link
            href="/lab"
            className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 hover:border-violet-500/50 transition-all shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <FlaskConical className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="font-semibold text-sm text-[var(--text-primary)]">
              Context Laboratory
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Adjust token budgets, toggle chunking and reranking, preview
              selected versus omitted messages, and run live model inferences.
            </p>
          </Link>

          <Link
            href="/analytics/retention-matrix"
            className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 hover:border-emerald-500/50 transition-all shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <BarChart3 className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="font-semibold text-sm text-[var(--text-primary)]">
              Context Retention Matrix
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Multi-dimensional heatmap revealing exactly where models retain
              constraints, resolve entities, or drop distant facts.
            </p>
          </Link>
        </div>
      </section>

      {/* Scientific Transparency Notice */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 flex items-start gap-4">
        <ShieldCheck className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
        <div className="flex flex-col gap-1 text-xs">
          <h4 className="font-semibold text-sm text-[var(--text-primary)]">
            Strict Scientific Integrity & Contamination Control
          </h4>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            LongContext-Eval enforces strict grouped conversation splitting (no
            intra-conversation task leakage), prefix-bounded retrieval (future
            turns are cryptographically masked), and strict track separation
            between full-context, budget-constrained, and diagnostic oracle
            references.
          </p>
        </div>
      </section>
    </div>
  );
}
