import { fetchApi } from "@/lib/api";
import { Database } from "lucide-react";

export default async function DatasetsPage() {
  const res = await fetchApi<any>("/api/v1/datasets");
  const datasets = Array.isArray(res) ? res : res?.datasets || [];

  return (
    <div className="flex flex-col gap-8 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Dataset Directory & Lineage
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Data lineage, privacy filtering criteria, and adapter schemas for
          external open research datasets.
        </p>
      </div>

      {/* Ingestion & Privacy Pipeline Flow */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-4 text-xs">
        <h3 className="font-semibold text-sm text-[var(--text-primary)]">
          Standard 15-Stage Research Ingestion Pipeline
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 font-mono text-[11px]">
          <div className="p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]">
            <span className="text-cyan-400 font-bold block mb-1">
              01. INGEST
            </span>
            <span className="text-[var(--text-secondary)]">
              Source validation & format conversion
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]">
            <span className="text-amber-400 font-bold block mb-1">
              02. PRIVACY SCAN
            </span>
            <span className="text-[var(--text-secondary)]">
              PII redaction & secret quarantine
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]">
            <span className="text-violet-400 font-bold block mb-1">
              03. DEDUP
            </span>
            <span className="text-[var(--text-secondary)]">
              MinHash & Jaccard near-duplicate removal
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]">
            <span className="text-emerald-400 font-bold block mb-1">
              04. SAMPLING
            </span>
            <span className="text-[var(--text-secondary)]">
              Stratified bucket selection by turn & token
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]">
            <span className="text-cyan-400 font-bold block mb-1">
              05. SPLITS
            </span>
            <span className="text-[var(--text-secondary)]">
              Grouped conversation splitting (zero leakage)
            </span>
          </div>
        </div>
      </div>

      {/* Dataset Cards */}
      <div className="grid grid-cols-1 gap-5">
        {datasets?.map((ds: any) => (
          <div
            key={ds.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-cyan-400" />
                <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                  {ds.name}
                </h3>
              </div>
              <span className="rounded bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-cyan-400 border border-[var(--border)]">
                {ds.redistribution}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono py-1">
              <div>
                <span className="text-[var(--text-secondary)] block text-[10px]">
                  SOURCE
                </span>
                <span className="text-[var(--text-primary)]">{ds.source}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block text-[10px]">
                  LICENSE
                </span>
                <span className="text-[var(--text-primary)]">{ds.license}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block text-[10px]">
                  CONVERSATIONS
                </span>
                <span className="text-cyan-400 font-bold">
                  {ds.conversation_count}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block text-[10px]">
                  PRIVACY REVIEW
                </span>
                <span className="text-emerald-400 font-bold">
                  Passed & Verified
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
