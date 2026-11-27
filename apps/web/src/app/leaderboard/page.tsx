"use client";

import { fetchApi } from "@/lib/api";
import { useEffect, useState } from "react";

export default function LeaderboardPage() {
  const [track, setTrack] = useState<string>("budget_constrained");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadLeaderboard() {
      setLoading(true);
      const res = await fetchApi<any>(`/api/v1/leaderboard?track=${track}`);
      setData(res);
      setLoading(false);
    }
    loadLeaderboard();
  }, [track]);

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Scientific Leaderboard
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Defensible evaluations with conversation-clustered bootstrap
            confidence intervals.
          </p>
        </div>

        {/* Track Selection Tabs */}
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 text-xs">
          <button
            onClick={() => setTrack("budget_constrained")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              track === "budget_constrained"
                ? "bg-[var(--surface-elevated)] text-cyan-400 border border-[var(--border)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Budget Constrained
          </button>
          <button
            onClick={() => setTrack("full_context")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              track === "full_context"
                ? "bg-[var(--surface-elevated)] text-cyan-400 border border-[var(--border)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Full Context
          </button>
          <button
            onClick={() => setTrack("oracle_diagnostic")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              track === "oracle_diagnostic"
                ? "bg-[var(--surface-elevated)] text-amber-400 border border-[var(--border)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Oracle Reference (Upper Bound)
          </button>
        </div>
      </div>

      {/* Track Disclaimer */}
      {track === "oracle_diagnostic" ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-300">
          <span className="font-bold">Diagnostic Upper Bound Track:</span>{" "}
          Oracle Evidence provides perfect ground-truth message spans directly
          to models. It isolates retrieval errors from reasoning errors and is
          strictly separated from practical competitive rankings.
        </div>
      ) : track === "full_context" ? (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-xs text-violet-300">
          <span className="font-bold">Full Context Track:</span> Models receive
          entire conversation prefixes without truncation. Only evaluations
          where the complete conversation fits within the model context window
          are included.
        </div>
      ) : (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs text-cyan-300">
          <span className="font-bold">Budget Constrained Track:</span> Practical
          real-world strategies operating under a fixed context budget (4K / 8K
          tokens). Compares lexical, dense, hybrid RRF, structured memory, and
          summarization.
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-xs font-mono text-[var(--text-secondary)]">
            Loading leaderboard rankings...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] font-mono text-[11px] bg-[var(--surface-elevated)]/50">
                  <th className="py-3 px-4 font-semibold w-12 text-center">
                    Rank
                  </th>
                  <th className="py-3 px-4 font-semibold">Model & Revision</th>
                  <th className="py-3 px-4 font-semibold">Context Strategy</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Primary Score
                  </th>
                  <th className="py-3 px-4 font-semibold text-center">
                    95% Bootstrap CI
                  </th>
                  <th className="py-3 px-4 font-semibold text-center">
                    Coverage
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Avg Latency
                  </th>
                  <th className="py-3 px-4 font-semibold text-right">
                    Input Tokens
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {data?.rankings?.map((entry: any, index: number) => {
                  const isTop = index === 0;
                  return (
                    <tr
                      key={entry.run_id}
                      className="hover:bg-[var(--surface-elevated)]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        {isTop ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-amber-400 text-xs">
                            1
                          </span>
                        ) : (
                          <span className="text-[var(--text-secondary)]">
                            {index + 1}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                        <div className="font-semibold">{entry.model_id}</div>
                        <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                          v1.0.0 • {entry.dataset_split} split
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-cyan-400">
                        <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 border border-[var(--border)]">
                          {entry.strategy_id}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-[var(--text-primary)]">
                        {(entry.score * 100).toFixed(1)}%
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono text-[11px] text-[var(--text-secondary)]">
                        [{(entry.ci_lower * 100).toFixed(1)}% -{" "}
                        {(entry.ci_upper * 100).toFixed(1)}%]
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono text-emerald-400">
                        {entry.task_coverage}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[var(--text-secondary)]">
                        {entry.avg_latency_ms} ms
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[var(--text-secondary)]">
                        {entry.avg_input_tokens?.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
