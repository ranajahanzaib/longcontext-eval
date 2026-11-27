"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ExperimentResultsPage() {
  const params = useParams();
  const runId = (params?.id as string) || "";

  const [data, setData] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    async function loadExp() {
      const expRes = await fetchApi<any>(`/api/v1/experiments/${runId}`);
      const resList = await fetchApi<any[]>(
        `/api/v1/experiments/${runId}/results`,
      );
      setData(expRes);
      setResults(resList || []);
    }
    loadExp();
  }, [runId]);

  if (!data) {
    return (
      <div className="p-8 text-xs font-mono text-[var(--text-secondary)]">
        Loading experiment results...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <Link
        href="/experiments"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Experiments</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {data.experiment?.name}
          </h1>
          <span className="font-mono text-xs text-cyan-400">{runId}</span>
        </div>
        <span className="rounded bg-emerald-500/10 text-emerald-400 px-3 py-1 text-xs font-mono border border-emerald-500/20 self-start sm:self-auto">
          Status: {data.experiment?.status}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            Mean Primary Score
          </span>
          <span className="text-2xl font-bold text-cyan-400">
            {(data.summary?.mean_primary_score * 100).toFixed(1)}%
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            Evaluated Tasks
          </span>
          <span className="text-2xl font-bold text-[var(--text-primary)]">
            {data.summary?.total_tasks}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            Classified Failures
          </span>
          <span className="text-2xl font-bold text-rose-400">
            {data.summary?.failures_count}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-1">
          <span className="text-[10px] text-[var(--text-secondary)] uppercase">
            Strategy & Model
          </span>
          <span className="text-xs font-bold text-violet-400 truncate">
            {data.experiment?.strategy_id}
          </span>
          <span className="text-[10px] text-[var(--text-secondary)] truncate">
            {data.experiment?.model_id}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden text-xs">
        <div className="p-4 border-b border-[var(--border)] font-semibold text-sm text-[var(--text-primary)]">
          Individual Task Evaluation Traces
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--surface-elevated)]/50">
                <th className="py-2.5 px-4">Task ID</th>
                <th className="py-2.5 px-4 text-center">Primary Score</th>
                <th className="py-2.5 px-4 text-center">EM / F1</th>
                <th className="py-2.5 px-4 text-center">Latency</th>
                <th className="py-2.5 px-4">Prediction</th>
                <th className="py-2.5 px-4">Classified Failure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {results.map((r: any) => (
                <tr
                  key={r.result_id}
                  className="hover:bg-[var(--surface-elevated)]/40 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono font-medium text-[var(--text-primary)]">
                    {r.task_id}
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono font-bold text-cyan-400">
                    {(r.score_components?.primary_score * 100).toFixed(0)}%
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono text-[var(--text-secondary)]">
                    {r.score_components?.normalized_exact_match} /{" "}
                    {r.score_components?.token_f1?.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono text-[var(--text-secondary)]">
                    {r.latency_ms} ms
                  </td>
                  <td className="py-2.5 px-4 text-[var(--text-secondary)] text-[11px] max-w-sm truncate">
                    &quot;{r.prediction}&quot;
                  </td>
                  <td className="py-2.5 px-4">
                    {r.error_type ? (
                      <span className="text-rose-400 font-mono text-[10px] font-bold">
                        {r.error_type}
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-mono text-[10px]">
                        Passed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
