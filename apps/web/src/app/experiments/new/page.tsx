"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function NewExperimentPage() {
  const router = useRouter();
  const [strategies, setStrategies] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);

  const [name, setName] = useState<string>("Custom Evaluation Run");
  const [strategyId, setStrategyId] = useState<string>("hybrid_retrieval");
  const [modelId, setModelId] = useState<string>("deterministic-eval-v1");
  const [budget, setBudget] = useState<number>(4096);
  const [split, setSplit] = useState<string>("test");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    async function loadOptions() {
      const s = await fetchApi<any[]>("/api/v1/strategies");
      const m = await fetchApi<any[]>("/api/v1/models");
      setStrategies(s || []);
      setModels(m || []);
    }
    loadOptions();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetchApi<any>("/api/v1/experiments", {
        method: "POST",
        body: JSON.stringify({
          name: name,
          strategy_id: strategyId,
          model_id: modelId,
          token_budget: budget,
          dataset_split: split,
        }),
      });
      if (res.run_id) {
        router.push(`/experiments/${res.run_id}`);
      }
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-3xl mx-auto">
      <Link
        href="/experiments"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Experiments</span>
      </Link>

      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Configure Evaluation Experiment
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Define reproducible experiment parameters, model adapter, token
          budget, and task split.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs shadow-sm"
      >
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
            Experiment Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded-lg bg-[var(--surface-elevated)] p-2.5 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Context Strategy
            </label>
            <select
              value={strategyId}
              onChange={(e) => setStrategyId(e.target.value)}
              className="rounded-lg bg-[var(--surface-elevated)] p-2.5 text-xs font-mono text-cyan-400 border border-[var(--border)] focus:outline-none"
            >
              {strategies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Model Adapter
            </label>
            <select
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="rounded-lg bg-[var(--surface-elevated)] p-2.5 text-xs font-mono text-violet-400 border border-[var(--border)] focus:outline-none"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
                Token Budget
              </label>
              <span className="font-mono text-cyan-400 font-bold">
                {budget} tokens
              </span>
            </div>
            <input
              type="range"
              min="512"
              max="16384"
              step="512"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer pt-2"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Dataset Split
            </label>
            <select
              value={split}
              onChange={(e) => setSplit(e.target.value)}
              className="rounded-lg bg-[var(--surface-elevated)] p-2.5 text-xs font-mono text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            >
              <option value="test">Test Split (Protected / Grouped)</option>
              <option value="dev">Dev Split</option>
              <option value="train">Train Split</option>
              <option value="all">All Splits</option>
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm text-xs"
          >
            <Play className="h-4 w-4" />
            <span>
              {isSubmitting
                ? "Executing Benchmark..."
                : "Launch Evaluation Run"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
