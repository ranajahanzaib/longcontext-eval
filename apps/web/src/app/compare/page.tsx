"use client";

import { fetchApi } from "@/lib/api";
import { GitCompare } from "lucide-react";
import { useEffect, useState } from "react";

export default function ComparePage() {
  const [experiments, setExperiments] = useState<any[]>([]);
  const [runA, setRunA] = useState<string>("baseline_hybrid_retrieval_determ");
  const [runB, setRunB] = useState<string>("baseline_no_context_determ");
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    async function loadExps() {
      const res = await fetchApi<any[]>("/api/v1/experiments");
      setExperiments(res || []);
      if (res && res.length >= 2) {
        setRunA(res[0].run_id);
        setRunB(res[1].run_id);
      }
    }
    loadExps();
  }, []);

  async function handleCompare() {
    setLoading(true);
    try {
      const res = await fetchApi<any>("/api/v1/compare", {
        method: "POST",
        body: JSON.stringify({ run_id_a: runA, run_id_b: runB }),
      });
      setComparison(res);
    } catch (err) {
      console.error("Comparison error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (runA && runB) {
      handleCompare();
    }
  }, [runA, runB]);

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Experiment Comparison Workbench
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Paired statistical comparison: evaluate head-to-head performance
          differences, task wins/losses/ties, and bootstrap hypothesis testing.
        </p>
      </div>

      {/* Selectors */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs shadow-sm">
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
            Strategy A (Baseline)
          </label>
          <select
            value={runA}
            onChange={(e) => setRunA(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs font-mono text-cyan-400 border border-[var(--border)] focus:outline-none"
          >
            {experiments.map((e) => (
              <option key={e.run_id} value={e.run_id}>
                {e.name} ({e.run_id})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
            Strategy B (Challenger)
          </label>
          <select
            value={runB}
            onChange={(e) => setRunB(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs font-mono text-violet-400 border border-[var(--border)] focus:outline-none"
          >
            {experiments.map((e) => (
              <option key={e.run_id} value={e.run_id}>
                {e.name} ({e.run_id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Statistical Summary */}
      {comparison && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
              Matched Tasks
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {comparison.matched_tasks_count}
            </div>
            <span className="text-[10px] text-[var(--text-secondary)]">
              Tasks evaluated in common
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
              Wins / Ties / Losses
            </span>
            <div className="text-2xl font-bold font-mono text-cyan-400">
              {comparison.wins_a} / {comparison.ties} / {comparison.wins_b}
            </div>
            <span className="text-[10px] text-[var(--text-secondary)]">
              Strategy A vs Strategy B
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
              Mean Difference
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {(comparison.statistical_test?.observed_difference * 100).toFixed(
                1,
              )}
              %
            </div>
            <span className="text-[10px] font-mono text-[var(--text-secondary)]">
              95% CI: [
              {(comparison.statistical_test?.ci_lower * 100).toFixed(1)}%,{" "}
              {(comparison.statistical_test?.ci_upper * 100).toFixed(1)}%]
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
              Empirical P-Value
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {comparison.statistical_test?.p_value}
            </div>
            <span className="text-[10px] text-[var(--text-secondary)]">
              Paired bootstrap significance
            </span>
          </div>
        </div>
      )}

      {/* Task breakdown table */}
      {comparison && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden text-xs">
          <div className="p-4 border-b border-[var(--border)] font-semibold text-sm text-[var(--text-primary)]">
            Task-by-Task Outcome Comparison
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--surface-elevated)]/50">
                  <th className="py-2.5 px-4">Task ID</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-center">Score A</th>
                  <th className="py-2.5 px-4 text-center">Score B</th>
                  <th className="py-2.5 px-4 text-center">Delta</th>
                  <th className="py-2.5 px-4">Prediction Comparison</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {comparison.task_breakdown?.map((t: any) => (
                  <tr
                    key={t.task_id}
                    className="hover:bg-[var(--surface-elevated)]/40 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono font-medium text-[var(--text-primary)]">
                      {t.task_id}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-secondary)]">
                      {t.category}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono">
                      {t.score_a}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono">
                      {t.score_b}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono font-bold">
                      <span
                        className={
                          t.diff > 0
                            ? "text-emerald-400"
                            : t.diff < 0
                              ? "text-rose-400"
                              : "text-[var(--text-secondary)]"
                        }
                      >
                        {t.diff > 0 ? `+${t.diff}` : t.diff}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-secondary)] text-[11px] max-w-xs truncate">
                      A: &quot;{t.prediction_a}&quot; | B: &quot;
                      {t.prediction_b}&quot;
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
