"use client";

import { fetchApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function DatasetDetailPage() {
  const params = useParams();
  const datasetId = (params?.id as string) || "synthetic-fixtures";

  const [dataset, setDataset] = useState<any>(null);

  useEffect(() => {
    async function loadDataset() {
      const res = await fetchApi<any>(`/api/v1/datasets/${datasetId}`);
      setDataset(res);
    }
    loadDataset();
  }, [datasetId]);

  if (!dataset) {
    return (
      <div className="p-8 text-xs font-mono text-[var(--text-secondary)]">
        Loading dataset profile...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-4xl mx-auto">
      <Link
        href="/datasets"
        className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Datasets</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <span className="font-mono text-xs text-cyan-400">{dataset.id}</span>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">
            {dataset.name}
          </h1>
        </div>
        <span className="rounded bg-cyan-500/10 text-cyan-400 px-3 py-1 text-xs font-mono border border-cyan-500/20 self-start sm:self-auto">
          {dataset.redistribution}
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-4 text-xs shadow-sm font-mono">
        <div>
          <span className="text-[var(--text-secondary)] text-[10px] block">
            SOURCE ATTRIBUTION
          </span>
          <span className="text-sm text-[var(--text-primary)]">
            {dataset.source}
          </span>
        </div>
        <div>
          <span className="text-[var(--text-secondary)] text-[10px] block">
            LICENSE INFORMATION
          </span>
          <span className="text-sm text-[var(--text-primary)]">
            {dataset.license}
          </span>
        </div>
        <div>
          <span className="text-[var(--text-secondary)] text-[10px] block">
            CONVERSATION COUNT
          </span>
          <span className="text-sm text-cyan-400 font-bold">
            {dataset.conversation_count}
          </span>
        </div>
      </div>
    </div>
  );
}
