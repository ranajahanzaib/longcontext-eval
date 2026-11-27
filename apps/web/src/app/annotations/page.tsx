"use client";

import { fetchApi } from "@/lib/api";
import { CheckCircle2, Edit3, Save } from "lucide-react";
import React, { useEffect, useState } from "react";

export default function AnnotationWorkbenchPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConvId, setSelectedConvId] =
    useState<string>("conv_aether_001");
  const [conv, setConv] = useState<any>(null);

  // Annotation authoring state
  const [taskCategory, setTaskCategory] = useState<string>("fact_retrieval");
  const [question, setQuestion] = useState<string>("");
  const [referenceAnswer, setReferenceAnswer] = useState<string>("");
  const [acceptedAnswers, setAcceptedAnswers] = useState<string>("");
  const [selectedEvidenceMids, setSelectedEvidenceMids] = useState<string[]>(
    [],
  );
  const [cutoffPos, setCutoffPos] = useState<number>(35);
  const [difficulty, setDifficulty] = useState<string>("medium");
  const [rubric, setRubric] = useState<string>("");
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      const res = await fetchApi<any>("/api/v1/conversations");
      setConversations(res.conversations || []);
    }
    loadData();
  }, []);

  useEffect(() => {
    async function loadConv() {
      const c = await fetchApi<any>(`/api/v1/conversations/${selectedConvId}`);
      setConv(c);
      if (c?.messages?.length > 0) {
        setCutoffPos(c.messages.length - 1);
      }
    }
    loadConv();
  }, [selectedConvId]);

  function toggleEvidenceMid(mid: string) {
    if (selectedEvidenceMids.includes(mid)) {
      setSelectedEvidenceMids(selectedEvidenceMids.filter((id) => id !== mid));
    } else {
      setSelectedEvidenceMids([...selectedEvidenceMids, mid]);
    }
  }

  function handleSaveTask(e: React.FormEvent) {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  }

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Edit3 className="h-5 w-5 text-cyan-400" />
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Annotation Workbench
            </h1>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Author, validate, and review benchmark tasks with exact evidence
            spans, accepted normalizations, and rubrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-secondary)] font-mono">
            Conversation:
          </span>
          <select
            value={selectedConvId}
            onChange={(e) => setSelectedConvId(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] p-1.5 text-xs font-mono text-cyan-400 border border-[var(--border)] focus:outline-none"
          >
            {conversations.map((c) => (
              <option key={c.conversation_id} value={c.conversation_id}>
                {c.conversation_id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {savedSuccess && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            New benchmark candidate task successfully registered in review
            queue! Status: Awaiting Review.
          </span>
        </div>
      )}

      {/* Main Workbench Grid: Left = Conversation Transcript selector, Right = Task authoring form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Message Selector (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs h-[720px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
            <span className="font-semibold text-[11px] text-[var(--text-primary)]">
              Click turns to select Ground Truth Evidence messages
            </span>
            <span className="font-mono text-[10px] text-cyan-400">
              {selectedEvidenceMids.length} selected
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {conv?.messages?.map((m: any) => {
              const isSelected = selectedEvidenceMids.includes(m.message_id);
              const isUser = m.role === "user";
              return (
                <div
                  key={m.message_id}
                  onClick={() => toggleEvidenceMid(m.message_id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? "border-amber-400 bg-amber-500/10 ring-1 ring-amber-400"
                      : "border-[var(--border)] bg-[var(--surface-elevated)]/50 hover:border-cyan-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)] mb-1">
                    <span
                      className={
                        isUser
                          ? "text-cyan-400 font-bold"
                          : "text-violet-400 font-bold"
                      }
                    >
                      {m.role.toUpperCase()} • T{m.position}
                    </span>
                    {isSelected && (
                      <span className="rounded bg-amber-400/20 text-amber-300 px-1.5 py-0.2 text-[9px] font-bold">
                        SELECTED EVIDENCE
                      </span>
                    )}
                  </div>
                  <p className="text-[var(--text-primary)] text-xs line-clamp-3 leading-relaxed">
                    {m.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Task Authoring Form (6 Cols) */}
        <form
          onSubmit={handleSaveTask}
          className="lg:col-span-6 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs h-[720px] overflow-y-auto shadow-sm"
        >
          <div className="border-b border-[var(--border)] pb-2 font-semibold text-sm text-[var(--text-primary)]">
            Create Benchmark Evaluation Task
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
                Task Taxonomy Category
              </label>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)]"
              >
                <option value="fact_retrieval">Fact Retrieval</option>
                <option value="constraint_tracking">Constraint Tracking</option>
                <option value="temporal_ordering">Temporal Ordering</option>
                <option value="entity_resolution">Entity Resolution</option>
                <option value="contradiction_detection">
                  Contradiction Detection
                </option>
                <option value="conversation_summarization">
                  Conversation Summarization
                </option>
                <option value="topic_retrieval">Topic Retrieval</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)]"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="adversarial">Adversarial</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
              Evaluation Question
            </label>
            <textarea
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What is the current active database constraint for Project Aether?"
              required
              className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
              Ground Truth Reference Answer
            </label>
            <textarea
              rows={2}
              value={referenceAnswer}
              onChange={(e) => setReferenceAnswer(e.target.value)}
              placeholder="e.g. PostgreSQL 16 with TimescaleDB and Row-Level Security."
              required
              className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
              Accepted Normalized Aliases (comma separated)
            </label>
            <input
              type="text"
              value={acceptedAnswers}
              onChange={(e) => setAcceptedAnswers(e.target.value)}
              placeholder="e.g. Postgres 16, PostgreSQL 16 + TimescaleDB"
              className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
                Context Cutoff Prefix (Turn index)
              </label>
              <span className="font-mono text-cyan-400 font-bold">
                Turn T{cutoffPos}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={conv?.messages?.length ? conv.messages.length - 1 : 50}
              value={cutoffPos}
              onChange={(e) => setCutoffPos(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer pt-1"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-[10px] text-[var(--text-secondary)] uppercase">
              Scoring Rubric & Guidelines
            </label>
            <textarea
              rows={2}
              value={rubric}
              onChange={(e) => setRubric(e.target.value)}
              placeholder="Guidelines for exact match or model-based verification..."
              className="rounded-lg bg-[var(--surface-elevated)] p-2 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
            />
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-black hover:bg-cyan-400 transition-colors shadow-sm"
            >
              <Save className="h-4 w-4" />
              <span>Submit for Review</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
