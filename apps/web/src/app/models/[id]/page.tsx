"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ModelProfilePage() {
  const params = useParams();
  const modelId = (params?.id as string) || "deterministic-eval-v1";

  const [model, setModel] = useState<any>(null);

  useEffect(() => {
    async function loadModel() {
      const res = await fetchApi<any>(`/api/v1/models/${modelId}`);
      setModel(res);
    }
    loadModel();
  }, [modelId]);

  if (!model) {
    return (
      <div className="p-8 text-xs font-mono text-[var(--text-secondary)]">
        Loading model profile...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-5xl mx-auto">
      <Link
        href="/models"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Model Directory</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {model.name}
          </h1>
          <span className="font-mono text-xs text-cyan-400">{model.id}</span>
        </div>
        <span className="rounded bg-emerald-500/10 text-emerald-400 px-3 py-1 text-xs font-mono border border-emerald-500/20 self-start sm:self-auto">
          Deterministic Reproducibility Ready
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
            Configured Context Window
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
            {model.context_window?.toLocaleString()} tokens
          </div>
          <span className="text-[10px] text-[var(--text-secondary)]">
            Evaluated without silent truncation
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
            Supported Features
          </span>
          <div className="text-sm font-semibold text-cyan-400 mt-1">
            {model.supported_features?.join(", ") ||
              "Streaming, Structured Output"}
          </div>
          <span className="text-[10px] text-[var(--text-secondary)]">
            Verified runtime integration
          </span>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-1">
          <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
            Evaluation Mode
          </span>
          <div className="text-sm font-semibold text-emerald-400 mt-1">
            Zero External API Key
          </div>
          <span className="text-[10px] text-[var(--text-secondary)]">
            Fast, offline, 100% reproducible
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 text-xs">
        <h3 className="font-semibold text-sm text-[var(--text-primary)]">
          Research Capabilities & Evaluation Notes
        </h3>
        <p className="text-[var(--text-secondary)] leading-relaxed">
          {model.recommended_for ||
            "Recommended for benchmark baselines and zero-cost local research reproducibility."}
        </p>
      </div>
    </div>
  );
}
