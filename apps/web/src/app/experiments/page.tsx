import { fetchApi } from "@/lib/api";
import { CheckCircle2, Plus } from "lucide-react";
import Link from "next/link";

export default async function ExperimentsPage() {
  const res = await fetchApi<any>("/api/v1/experiments");
  const experiments = Array.isArray(res) ? res : res?.experiments || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Experiment Management
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage, execute, and analyze reproducible benchmark evaluation runs.
          </p>
        </div>

        <Link
          href="/experiments/new"
          className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Experiment</span>
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden text-xs shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--surface-elevated)]/50">
                <th className="py-3 px-4 font-semibold">Run ID</th>
                <th className="py-3 px-4 font-semibold">Experiment Name</th>
                <th className="py-3 px-4 font-semibold">Strategy</th>
                <th className="py-3 px-4 font-semibold">Model</th>
                <th className="py-3 px-4 font-semibold text-right">Budget</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {experiments?.map((e: any) => (
                <tr
                  key={e.run_id}
                  className="hover:bg-[var(--surface-elevated)]/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-medium text-cyan-400">
                    {e.run_id}
                  </td>
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    {e.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {e.strategy_id}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {e.model_id}
                  </td>
                  <td className="py-3 px-4 text-right font-mono">
                    {e.token_budget} tok
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 text-emerald-400 px-2 py-0.5 font-mono text-[10px] border border-emerald-500/20">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>{e.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/experiments/${e.run_id}`}
                      className="font-semibold text-cyan-400 hover:underline"
                    >
                      View Results &rarr;
                    </Link>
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
