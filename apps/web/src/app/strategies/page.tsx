import { fetchApi } from "@/lib/api";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function StrategiesPage() {
  const res = await fetchApi<any>("/api/v1/strategies");
  const strategies = Array.isArray(res) ? res : res?.strategies || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Context Strategies Directory
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Directory of all 16 context-management architectures evaluated on
          LongContext-Eval.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strategies?.map((s: any) => (
          <div
            key={s.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-3 shadow-sm hover:border-cyan-500/40 transition-colors"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[var(--text-primary)]">
                  {s.name}
                </span>
                <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-[var(--border)]">
                  {s.id}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {s.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-xs">
              <span
                className={`text-[10px] font-mono ${s.is_oracle ? "text-amber-400 font-bold" : "text-emerald-400"}`}
              >
                {s.is_oracle
                  ? "DIAGNOSTIC ORACLE TRACK"
                  : "BUDGET CONSTRAINED TRACK"}
              </span>
              <Link
                href={`/strategies/${s.id}`}
                className="flex items-center gap-1 font-semibold text-cyan-400 hover:underline text-xs"
              >
                <span>Analyze</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
