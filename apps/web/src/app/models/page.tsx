import { fetchApi } from "@/lib/api";
import { ArrowRight, Cpu } from "lucide-react";
import Link from "next/link";

export default async function ModelsPage() {
  const res = await fetchApi<any>("/api/v1/models");
  const models = Array.isArray(res) ? res : res?.models || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Model Directory
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Evaluated model architectures, context window configurations, and
          verified baseline capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {models?.map((m: any) => (
          <div
            key={m.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-4 shadow-sm hover:border-cyan-500/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                  <Cpu className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                    {m.name}
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    {m.id}
                  </span>
                </div>
              </div>

              <span className="rounded bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 font-mono text-[10px] border border-emerald-500/20">
                Verified Local
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-lg bg-[var(--surface-elevated)] p-3 text-xs font-mono">
              <div>
                <span className="text-[var(--text-secondary)] text-[10px] block">
                  CONTEXT WINDOW
                </span>
                <span className="text-[var(--text-primary)] font-bold">
                  {m.context_window?.toLocaleString()} tok
                </span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] text-[10px] block">
                  INFERENCE
                </span>
                <span className="text-cyan-400 font-bold">Zero Download</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] text-[10px] block">
                  REVISION
                </span>
                <span className="text-[var(--text-secondary)]">v1.0.0</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--text-secondary)] text-[11px]">
                Evaluated across 7 benchmark categories
              </span>
              <Link
                href={`/models/${m.id}`}
                className="flex items-center gap-1 font-semibold text-cyan-400 hover:underline text-xs"
              >
                <span>Performance Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
