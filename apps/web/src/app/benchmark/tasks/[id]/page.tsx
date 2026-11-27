"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function TaskDetailPage() {
  const params = useParams();
  const taskId = (params?.id as string) || "task_aether_fact_01";

  const [task, setTask] = useState<any>(null);

  useEffect(() => {
    async function loadTask() {
      const res = await fetchApi<any>(`/api/v1/benchmark/tasks/${taskId}`);
      setTask(res);
    }
    loadTask();
  }, [taskId]);

  if (!task) {
    return (
      <div className="p-8 text-xs font-mono text-[var(--text-secondary)]">
        Loading task details...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-4xl mx-auto">
      <Link
        href="/benchmark/tasks"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Benchmark Tasks</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <span className="font-mono text-xs text-cyan-400">
            {task.task_id}
          </span>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">
            {task.question}
          </h1>
        </div>
        <span className="rounded bg-amber-400/10 text-amber-400 px-3 py-1 text-xs font-mono border border-amber-400/20 self-start sm:self-auto">
          {task.task_type}
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-4 text-xs shadow-sm">
        <div>
          <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
            Ground Truth Reference Answer
          </span>
          <div className="mt-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-300 font-mono text-xs">
            {task.reference_answer}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs pt-2">
          <div>
            <span className="text-[var(--text-secondary)] text-[10px] block">
              CONVERSATION
            </span>
            <Link
              href={`/conversations/${task.conversation_id}`}
              className="text-cyan-400 hover:underline"
            >
              {task.conversation_id}
            </Link>
          </div>
          <div>
            <span className="text-[var(--text-secondary)] text-[10px] block">
              CONTEXT CUTOFF
            </span>
            <span className="text-rose-400 font-bold">
              Turn T{task.context_cutoff}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-secondary)] text-[10px] block">
              DIFFICULTY
            </span>
            <span className="text-[var(--text-primary)] capitalize">
              {task.difficulty}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-secondary)] text-[10px] block">
              SPLIT
            </span>
            <span className="text-[var(--text-primary)] capitalize">
              {task.split}
            </span>
          </div>
        </div>

        {task.evaluation_rubric && (
          <div className="border-t border-[var(--border)] pt-3">
            <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
              Evaluation Rubric
            </span>
            <p className="text-[var(--text-secondary)] text-xs mt-1 leading-relaxed">
              {task.evaluation_rubric}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
