"use client";

import { fetchApi } from "@/lib/api";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

export default function RetrievalObservatoryPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConvId, setSelectedConvId] =
    useState<string>("conv_aether_001");
  const [cutoffPos, setCutoffPos] = useState<number>(35);
  const [query, setQuery] = useState<string>(
    "What was our target device fleet size?",
  );
  const [retrievalMode, setRetrievalMode] = useState<string>("hybrid");
  const [rerank, setRerank] = useState<boolean>(true);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    async function loadConvs() {
      const res = await fetchApi<any>("/api/v1/conversations");
      setConversations(res.conversations || []);
    }
    loadConvs();
  }, []);

  async function handleSearch() {
    setLoading(true);
    try {
      const res = await fetchApi<any>("/api/v1/retrieval/search", {
        method: "POST",
        body: JSON.stringify({
          conversation_id: selectedConvId,
          cutoff_pos: cutoffPos,
          query: query,
          mode: retrievalMode,
          top_k: 5,
          rerank: rerank,
        }),
      });
      setResults(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    handleSearch();
  }, [selectedConvId, retrievalMode, rerank]);

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Retrieval Observatory
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Inspect lexical BM25, dense semantic vector, and hybrid Reciprocal
          Rank Fusion (RRF) search mechanics with strict prefix boundary
          enforcement.
        </p>
      </div>

      {/* Query Bar */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-4 text-xs shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter search query over conversation history..."
              className="w-full rounded-lg bg-[var(--surface-elevated)] p-2.5 pl-9 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            />
            <Search className="h-4 w-4 text-[var(--text-secondary)] absolute left-3 top-3" />
          </div>

          <button
            onClick={handleSearch}
            className="w-full sm:w-auto rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-black hover:bg-cyan-400 transition-colors"
          >
            Search Index
          </button>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-[var(--border)] font-mono text-[11px]">
          <div>
            <label className="text-[var(--text-secondary)] block text-[10px] mb-1">
              CONVERSATION
            </label>
            <select
              value={selectedConvId}
              onChange={(e) => setSelectedConvId(e.target.value)}
              className="w-full rounded bg-[var(--surface-elevated)] p-1.5 text-[var(--text-primary)] border border-[var(--border)]"
            >
              {conversations.map((c) => (
                <option key={c.conversation_id} value={c.conversation_id}>
                  {c.conversation_id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[var(--text-secondary)] block text-[10px] mb-1">
              RETRIEVAL ALGORITHM
            </label>
            <select
              value={retrievalMode}
              onChange={(e) => setRetrievalMode(e.target.value)}
              className="w-full rounded bg-[var(--surface-elevated)] p-1.5 text-cyan-400 border border-[var(--border)] font-semibold"
            >
              <option value="hybrid">Hybrid (BM25 + Dense RRF)</option>
              <option value="dense">Dense Semantic Vector</option>
              <option value="bm25">Lexical BM25 Okapi</option>
            </select>
          </div>

          <div>
            <label className="text-[var(--text-secondary)] block text-[10px] mb-1">
              RERANKING
            </label>
            <label className="flex items-center gap-2 p-1.5 text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={rerank}
                onChange={(e) => setRerank(e.target.checked)}
                className="accent-cyan-400"
              />
              <span>Cross-Encoder Rerank</span>
            </label>
          </div>

          <div>
            <label className="text-[var(--text-secondary)] block text-[10px] mb-1">
              STRICT CUTOFF PREFIX
            </label>
            <span className="text-rose-400 font-bold block pt-1.5">
              Turns ≤ {cutoffPos} only
            </span>
          </div>
        </div>
      </div>

      {/* Retrieval Diagnostics & Results */}
      {results && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
            <span>
              Retrieved{" "}
              <strong className="text-cyan-400">
                {results.results?.length}
              </strong>{" "}
              candidate chunks in{" "}
              <strong className="text-[var(--text-primary)]">
                {results.latency_ms} ms
              </strong>{" "}
              from {results.total_candidates} index chunks
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {results.results?.map((res: any) => (
              <div
                key={res.chunk_id}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col gap-2 text-xs"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-cyan-500/20 text-cyan-300 px-2 py-0.5 font-bold">
                      RANK #{res.rank}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      Chunk: {res.chunk_id}
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold">
                    RRF Score: {res.score.toFixed(4)}
                  </span>
                </div>
                <div className="rounded bg-[var(--background)] p-3 font-mono text-[11px] text-[var(--text-primary)] border border-[var(--border)] whitespace-pre-wrap">
                  {res.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
