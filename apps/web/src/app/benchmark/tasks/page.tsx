import { fetchApi } from "@/lib/api";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function BenchmarkTasksPage() {
  const data = await fetchApi<any>("/api/v1/benchmark/tasks");
  const tasks = data.tasks || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Benchmark Evaluation Tasks
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Catalog of verified benchmark evaluation tasks with strict context
          cutoffs, evidence message spans, and rubrics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.map((task: any) => (
          <div
            key={task.task_id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-colors shadow-sm"
          >
            <div className="flex flex-col gap-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-cyan-400">
                  {task.task_id}
                </span>
                <span className="text-[var(--text-secondary)] text-[10px]">
                  •
                </span>
                <span className="rounded bg-amber-400/10 text-amber-400 px-2 py-0.5 text-[10px] font-mono border border-amber-400/20">
                  {task.task_type}
                </span>
                <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)] border border-[var(--border)]">
                  Difficulty: {task.difficulty}
                </span>
                <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-rose-400 border border-[var(--border)]">
                  Cutoff: Turn T{task.context_cutoff}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {task.question}
              </h3>
              <p className="text-xs text-emerald-400 font-mono line-clamp-1">
                Ref: &ldquo;{task.reference_answer}&rdquo;
              </p>
            </div>

            <Link
              href={`/conversations/${task.conversation_id}`}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs font-semibold text-cyan-300 border border-[var(--border)] hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all shrink-0"
            >
              <span>Inspect in Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
