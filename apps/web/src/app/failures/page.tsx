"use client";

import { fetchApi } from "@/lib/api";
import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";

export default function FailuresPage() {
  const [data, setData] = useState<any>(null);
  const [selectedFailure, setSelectedFailure] = useState<any>(null);

  useEffect(() => {
    async function loadFailures() {
      const res = await fetchApi<any>("/api/v1/analytics/failures");
      setData(res);
      if (res.sample_failures?.[0]) {
        setSelectedFailure(res.sample_failures[0]);
      }
    }
    loadFailures();
  }, []);

  const failureDistribution = data?.failure_distribution || {};

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Failure Analysis Observatory
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Systematic failure classification: distinguish between retrieval
          omissions, reasoning errors, outdated information, and hallucinated
          abstentions.
        </p>
      </div>

      {/* Failure Category Distribution Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(failureDistribution).map(([errorType, count]) => (
          <div
            key={errorType}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between"
          >
            <span className="font-mono text-[10px] text-[var(--text-secondary)] uppercase">
              {errorType.replace(/_/g, " ")}
            </span>
            <div className="text-2xl font-bold font-mono text-rose-400 mt-2">
              {count as number}
            </div>
          </div>
        ))}
      </div>

      {/* Failure Inspector List & Trace View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Failure List (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs h-[600px] overflow-y-auto">
          <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)] mb-1">
            Classified Failure Traces ({data?.sample_failures?.length || 0})
          </span>
          {data?.sample_failures?.map((f: any) => (
            <button
              key={f.result_id}
              onClick={() => setSelectedFailure(f)}
              className={`p-3 rounded-lg border text-left transition-all ${
                selectedFailure?.result_id === f.result_id
                  ? "bg-[var(--surface-elevated)] border-rose-500/50"
                  : "border-[var(--border)] hover:bg-[var(--surface-elevated)]/50"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-rose-400 mb-1">
                <span>{f.error_type}</span>
                <span className="text-[var(--text-secondary)]">
                  {f.strategy_id}
                </span>
              </div>
              <p className="text-xs text-[var(--text-primary)] line-clamp-2">
                {f.question}
              </p>
            </button>
          ))}
        </div>

        {/* Trace Inspector (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs h-[600px] overflow-y-auto">
          {selectedFailure ? (
            <div className="flex flex-col gap-4">
              <div className="border-b border-[var(--border)] pb-3">
                <span className="rounded bg-rose-500/20 text-rose-300 px-2.5 py-0.5 font-mono text-[11px] font-bold border border-rose-500/30">
                  {selectedFailure.error_type}
                </span>
                <h3 className="font-semibold text-sm text-[var(--text-primary)] mt-2">
                  {selectedFailure.question}
                </h3>
                <div className="font-mono text-[11px] text-[var(--text-secondary)] mt-1">
                  Task ID: {selectedFailure.task_id} • Strategy:{" "}
                  {selectedFailure.strategy_id} • Model:{" "}
                  {selectedFailure.model_id}
                </div>
              </div>

              {/* Expected vs Actual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
                    Expected Ground Truth
                  </span>
                  <div className="mt-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-300 font-mono text-xs">
                    {selectedFailure.reference_answer}
                  </div>
                </div>

                <div>
                  <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
                    Observed Model Output
                  </span>
                  <div className="mt-1 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-rose-300 font-mono text-xs">
                    {selectedFailure.prediction}
                  </div>
                </div>
              </div>

              {/* Diagnostic Root Cause Analysis */}
              <div className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] p-4 flex flex-col gap-2">
                <span className="font-semibold text-xs text-[var(--text-primary)]">
                  Scientific Failure Diagnostic
                </span>
                <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                  {selectedFailure.error_type ===
                  "superseded_constraint_retained"
                    ? "The evaluated context strategy failed to retrieve or emphasize the explicit correction turn, causing the model to output an obsolete requirement."
                    : selectedFailure.error_type ===
                        "relevant_evidence_not_retrieved"
                      ? "The retrieval index did not include the necessary evidence message within its top-K candidates, resulting in model starvation."
                      : "The model received the conversational evidence but failed to correctly resolve the semantic constraints."}
                </p>
                <div className="font-mono text-[10px] text-[var(--text-secondary)] pt-1">
                  Presented Context Hash:{" "}
                  {selectedFailure.presented_context_hash}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[var(--text-secondary)] font-mono">
              Select a failure case to inspect root-cause analysis.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
