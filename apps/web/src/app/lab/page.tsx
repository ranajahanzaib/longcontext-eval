"use client";

import { fetchApi } from "@/lib/api";
import { FileText, FlaskConical, Play, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function ContextLaboratoryPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [strategies, setStrategies] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);

  // Lab controls
  const [selectedConvId, setSelectedConvId] =
    useState<string>("conv_aether_001");
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [selectedStrategyId, setSelectedStrategyId] =
    useState<string>("hybrid_retrieval");
  const [selectedModelId, setSelectedModelId] = useState<string>(
    "deterministic-eval-v1",
  );
  const [tokenBudget, setTokenBudget] = useState<number>(4096);

  // Results
  const [previewData, setPreviewData] = useState<any>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      const convs = await fetchApi<any>("/api/v1/conversations");
      const strats = await fetchApi<any>("/api/v1/strategies");
      const mods = await fetchApi<any>("/api/v1/models");

      setConversations(convs.conversations || []);
      setStrategies(strats || []);
      setModels(mods || []);

      if (convs.conversations?.[0]) {
        loadTasksForConv(convs.conversations[0].conversation_id);
      }
    }
    loadData();
  }, []);

  async function loadTasksForConv(convId: string) {
    const res = await fetchApi<any>(
      `/api/v1/benchmark/tasks?conversation_id=${convId}`,
    );
    setTasks(res.tasks || []);
    if (res.tasks?.[0]) {
      setSelectedTaskId(res.tasks[0].task_id);
    }
  }

  const activeTask =
    tasks.find((t) => t.task_id === selectedTaskId) || tasks[0];

  async function handleRunLaboratory(executeModel: boolean = true) {
    if (!activeTask) return;
    setIsRunning(true);

    try {
      const res = await fetchApi<any>("/api/v1/context/preview", {
        method: "POST",
        body: JSON.stringify({
          conversation_id: selectedConvId,
          cutoff_pos: activeTask.context_cutoff,
          question: activeTask.question,
          strategy_id: selectedStrategyId,
          token_budget: tokenBudget,
          execute_model_id: executeModel ? selectedModelId : null,
        }),
      });
      setPreviewData(res);
    } catch (err) {
      console.error("Context preview error:", err);
    } finally {
      setIsRunning(false);
    }
  }

  // Trigger initial run when task loads
  useEffect(() => {
    if (activeTask) {
      handleRunLaboratory(true);
    }
  }, [activeTask?.task_id, selectedStrategyId, tokenBudget]);

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Context Laboratory
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Interactive test bench: observe how context-management strategies
          compress, select, or drop information presented to models.
        </p>
      </div>

      {/* Control Panel */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs shadow-sm">
        {/* 1. Conversation */}
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
            1. Conversation Corpus
          </label>
          <select
            value={selectedConvId}
            onChange={(e) => {
              setSelectedConvId(e.target.value);
              loadTasksForConv(e.target.value);
            }}
            className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
          >
            {conversations.map((c) => (
              <option key={c.conversation_id} value={c.conversation_id}>
                {c.conversation_id} ({c.message_count} turns)
              </option>
            ))}
          </select>
        </div>

        {/* 2. Benchmark Task */}
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
            2. Evaluation Question
          </label>
          <select
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
          >
            {tasks.map((t) => (
              <option key={t.task_id} value={t.task_id}>
                [{t.task_type}] {t.question.slice(0, 45)}...
              </option>
            ))}
          </select>
        </div>

        {/* 3. Context Strategy */}
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
            3. Context Strategy
          </label>
          <select
            value={selectedStrategyId}
            onChange={(e) => setSelectedStrategyId(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-cyan-400 font-mono border border-[var(--border)] focus:outline-none"
          >
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Token Budget Slider */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              4. Token Budget
            </label>
            <span className="font-mono text-cyan-400 font-bold">
              {tokenBudget} tokens
            </span>
          </div>
          <input
            type="range"
            min="512"
            max="16384"
            step="512"
            value={tokenBudget}
            onChange={(e) => setTokenBudget(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Main Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Constructed Context View (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              <span className="font-semibold text-sm text-[var(--text-primary)]">
                Constructed Model Context
              </span>
            </div>
            {previewData && (
              <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-secondary)]">
                <span>
                  <strong className="text-cyan-400">
                    {previewData.context_token_count}
                  </strong>{" "}
                  / {tokenBudget} tokens
                </span>
                <span>•</span>
                <span>
                  {previewData.selected_positions?.length || 0} turns selected
                </span>
                <span>•</span>
                <span>{previewData.processing_latency_ms} ms</span>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-[var(--background)] p-4 font-mono text-[11px] text-[var(--text-primary)] border border-[var(--border)] h-[540px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
            {previewData?.constructed_context || "Configuring strategy..."}
          </div>
        </div>

        {/* Diagnostic & Inference Inspector (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <span className="font-semibold text-sm text-[var(--text-primary)]">
                Inference & Ground Truth
              </span>
            </div>
            <button
              onClick={() => handleRunLaboratory(true)}
              disabled={isRunning}
              className="flex items-center gap-1.5 rounded bg-cyan-500/20 px-2.5 py-1 text-cyan-300 font-semibold border border-cyan-500/30 hover:bg-cyan-500/30 transition-all"
            >
              <Play className="h-3 w-3" />
              <span>{isRunning ? "Running..." : "Re-Execute"}</span>
            </button>
          </div>

          {/* Question */}
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
              Evaluation Question
            </span>
            <p className="font-medium text-sm text-[var(--text-primary)]">
              {activeTask?.question}
            </p>
          </div>

          {/* Reference Answer */}
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
              Expected Reference Answer
            </span>
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5 text-emerald-300 font-mono text-xs">
              {activeTask?.reference_answer}
            </div>
          </div>

          {/* Model Output */}
          <div className="flex flex-col gap-1 border-t border-[var(--border)] pt-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
                Model Prediction
              </span>
              <span className="font-mono text-[10px] text-cyan-400">
                {selectedModelId}
              </span>
            </div>
            <div className="rounded-lg bg-[var(--background)] border border-[var(--border)] p-3 font-mono text-xs text-[var(--text-primary)] min-h-[90px]">
              {previewData?.model_output?.prediction ||
                "Executing model generation..."}
            </div>
          </div>

          {/* Retrieved Evidence Status */}
          <div className="flex flex-col gap-1.5 border-t border-[var(--border)] pt-3">
            <span className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">
              Evidence Retrieval Coverage
            </span>
            <div className="flex flex-col gap-1 font-mono text-[11px]">
              {activeTask?.evidence_message_ids?.map((evMid: string) => {
                const wasRetrieved =
                  previewData?.retrieved_evidence_ids?.includes(evMid);
                return (
                  <div
                    key={evMid}
                    className="flex items-center justify-between p-2 rounded bg-[var(--surface-elevated)] border border-[var(--border)]"
                  >
                    <span>{evMid}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        wasRetrieved ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {wasRetrieved ? "RETRIEVED" : "OMITTED"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
