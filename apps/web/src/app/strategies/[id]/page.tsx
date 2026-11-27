"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function StrategyAnalysisPage() {
  const params = useParams();
  const stratId = (params?.id as string) || "hybrid_retrieval";

  const [strategy, setStrategy] = useState<any>(null);

  useEffect(() => {
    async function loadStrat() {
      const res = await fetchApi<any>(`/api/v1/strategies/${stratId}`);
      setStrategy(res);
    }
    loadStrat();
  }, [stratId]);

  if (!strategy) {
    return (
      <div className="p-8 text-xs font-mono text-[var(--text-secondary)]">
        Loading strategy analysis...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-5xl mx-auto">
      <Link
        href="/strategies"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Strategies Directory</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {strategy.name}
          </h1>
          <span className="font-mono text-xs text-cyan-400">{strategy.id}</span>
        </div>
        <span
          className={`rounded px-3 py-1 text-xs font-mono border self-start sm:self-auto ${
            strategy.is_oracle
              ? "bg-amber-500/10 text-amber-400 border-amber-500/30 font-bold"
              : "bg-cyan-500/10 text-cyan-400 border-cyan-500/30"
          }`}
        >
          {strategy.is_oracle
            ? "Oracle Diagnostic Upper Bound"
            : "Competitive Evaluation Track"}
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 text-xs">
        <h3 className="font-semibold text-sm text-[var(--text-primary)]">
          Strategy Architectural Description
        </h3>
        <p className="text-[var(--text-secondary)] leading-relaxed text-xs">
          {strategy.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            TOKEN BUDGET COMPLIANCE
          </span>
          <span className="text-emerald-400 font-bold text-sm">
            Strictly Enforced
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            PREFIX BOUNDARY MASKING
          </span>
          <span className="text-cyan-400 font-bold text-sm">
            Turns &le; Cutoff
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            INTERACTIVE DEMO
          </span>
          <Link
            href="/lab"
            className="text-violet-400 font-bold text-sm hover:underline"
          >
            Open in Context Lab &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
