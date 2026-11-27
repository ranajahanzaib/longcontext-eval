"use client";

import { CheckCircle2, Key, Settings } from "lucide-react";
import React, { useState } from "react";

export default function SettingsPage() {
  const [apiBase, setApiBase] = useState<string>(
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8005",
  );
  const [dataDir, setDataDir] = useState<string>("data");
  const [saved, setSaved] = useState<boolean>(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-3xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Local Settings & Configuration
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage local analytical engine parameters, API endpoints, and storage
          paths.
        </p>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>Local configuration successfully updated!</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs shadow-sm"
      >
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
            FastAPI Analytical Backend Base URL
          </label>
          <input
            type="text"
            value={apiBase}
            onChange={(e) => setApiBase(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2.5 font-mono text-xs text-cyan-400 border border-[var(--border)] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
            Benchmark Data Storage Directory
          </label>
          <input
            type="text"
            value={dataDir}
            onChange={(e) => setDataDir(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2.5 font-mono text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
          />
        </div>

        <div className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] p-4 flex flex-col gap-2 mt-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs">
            <Key className="h-4 w-4" />
            <span>External Inference Provider Credentials</span>
          </div>
          <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
            By default, LongContext-Eval operates completely offline and
            CPU-only using deterministic local evaluators. Optional external
            inference API keys (e.g. <code>OPENAI_API_KEY</code>) must be
            configured server-side via environment variables and are never
            exposed to browser bundles.
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm text-xs"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
