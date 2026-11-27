import { fetchApi } from "@/lib/api";
import { FileText } from "lucide-react";

export default async function DownloadsPage() {
  const data = await fetchApi<any>("/api/v1/exports");

  const citationBibTeX = `@article{jahanzaib2026longcontext,
  title={LongContext-Eval: Understanding Conversations Beyond the Context Window},
  author={Jahanzaib, Rana},
  journal={Open Source Scientific Benchmarking Repository},
  year={2026},
  url={https://github.com/ranajahanzaib/longcontext-eval}
}`;

  return (
    <div className="flex flex-col gap-8 py-8 px-4 sm:px-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Benchmark Downloads & Manifests
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Download immutable benchmark snapshots, evaluation scripts, task
          manifests, and citation metadata.
        </p>
      </div>

      {/* Files List */}
      <div className="grid grid-cols-1 gap-3">
        {data.files?.map((f: any) => (
          <div
            key={f.name}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center justify-between text-xs shadow-sm"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-cyan-400" />
              <div>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {f.name}
                </span>
                <span className="text-[var(--text-secondary)] block text-[11px] font-mono">
                  {f.path}
                </span>
              </div>
            </div>

            <span className="rounded bg-[var(--surface-elevated)] px-3 py-1 font-mono text-[11px] text-emerald-400 border border-[var(--border)]">
              Verified v1.0.0
            </span>
          </div>
        ))}
      </div>

      {/* Citation Box */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col gap-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm text-[var(--text-primary)]">
            BibTeX Citation
          </span>
        </div>
        <pre className="rounded-lg bg-[var(--background)] p-4 font-mono text-[11px] text-[var(--text-primary)] border border-[var(--border)] overflow-x-auto whitespace-pre leading-relaxed">
          {citationBibTeX}
        </pre>
      </div>
    </div>
  );
}
