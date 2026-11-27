"use client";

import {
  ConversationMemoryMap,
  EvidenceConnection,
  MemoryNode,
} from "@/components/visualizations/conversation-memory-map";
import { fetchApi } from "@/lib/api";
import { Bot, User } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ConversationInvestigationPage() {
  const params = useParams();
  const convId = (params?.id as string) || "conv_aether_001";

  const [conversation, setConversation] = useState<any>(null);
  const [memoryMapData, setMemoryMapData] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedMessagePos, setSelectedMessagePos] = useState<number | null>(
    null,
  );

  useEffect(() => {
    async function loadData() {
      const conv = await fetchApi<any>(`/api/v1/conversations/${convId}`);
      const map = await fetchApi<any>(
        `/api/v1/conversations/${convId}/memory-map`,
      );
      const tasksRes = await fetchApi<any>(
        `/api/v1/benchmark/tasks?conversation_id=${convId}`,
      );

      setConversation(conv);
      setMemoryMapData(map);
      setTasks(tasksRes.tasks || []);
      if (tasksRes.tasks && tasksRes.tasks.length > 0) {
        setSelectedTask(tasksRes.tasks[0]);
      }
    }
    loadData();
  }, [convId]);

  if (!conversation || !memoryMapData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-xs font-mono text-[var(--text-secondary)]">
        Loading scientific investigation workspace for {convId}...
      </div>
    );
  }

  const nodes: MemoryNode[] = memoryMapData.nodes || [];
  const connections: EvidenceConnection[] =
    memoryMapData.evidence_connections || [];

  return (
    <div className="flex flex-col gap-4 p-4 max-w-[1600px] mx-auto min-h-[calc(100vh-3.5rem)]">
      {/* Signature Conversation Memory Map on Top */}
      <ConversationMemoryMap
        conversationId={convId}
        nodes={nodes}
        evidenceConnections={connections}
        selectedMessagePos={selectedMessagePos ?? undefined}
        selectedTaskId={selectedTask?.task_id}
        onSelectMessage={(pos) => setSelectedMessagePos(pos)}
        onSelectTask={(tid) => {
          const t = tasks.find((item) => item.task_id === tid);
          if (t) setSelectedTask(t);
        }}
        cutoffPos={selectedTask?.context_cutoff}
      />

      {/* 3-Panel Synchronized Research Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Left Panel: Navigation, Topics, Entities, Constraints (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs h-[720px] overflow-y-auto">
          {/* Metadata */}
          <div className="border-b border-[var(--border)] pb-3">
            <span className="font-mono text-cyan-400 font-semibold">
              {conversation.conversation_id}
            </span>
            <div className="text-[var(--text-secondary)] text-[11px] mt-1">
              {conversation.message_count} turns •{" "}
              {conversation.token_counts?.approx_total?.toLocaleString()} approx
              tokens
            </div>
          </div>

          {/* Available Benchmark Tasks */}
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Evaluation Tasks ({tasks.length})
            </span>
            <div className="flex flex-col gap-1.5">
              {tasks.map((t) => (
                <button
                  key={t.task_id}
                  onClick={() => setSelectedTask(t)}
                  className={`text-left p-2 rounded-lg border transition-all ${
                    selectedTask?.task_id === t.task_id
                      ? "bg-[var(--surface-elevated)] border-amber-500/40 text-[var(--text-primary)]"
                      : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)]/50"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-0.5">
                    <span className="text-amber-400 font-semibold">
                      {t.task_type}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      Cutoff T{t.context_cutoff}
                    </span>
                  </div>
                  <div className="line-clamp-2 text-xs">{t.question}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Constraints Directory */}
          {conversation.constraints && conversation.constraints.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3">
              <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Tracked Constraints
              </span>
              <div className="flex flex-col gap-1.5 font-mono text-[11px]">
                {conversation.constraints.map((c: any) => (
                  <div
                    key={c.constraint_id}
                    className="p-2 rounded bg-[var(--surface-elevated)] border border-[var(--border)]"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-[var(--text-primary)]">
                        {c.title}
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] ${
                          c.status === "active"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {c.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-[10px] mt-1 font-sans">
                      {c.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Entities Directory */}
          {conversation.entities && conversation.entities.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3">
              <span className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Entity Directory
              </span>
              <div className="flex flex-wrap gap-1">
                {conversation.entities.map((e: any) => (
                  <span
                    key={e.entity_id}
                    className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)] border border-[var(--border)]"
                  >
                    {e.name}{" "}
                    <span className="opacity-50">({e.entity_type})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Center Panel: Synchronized Conversation Transcript (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs h-[720px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2 text-[11px] text-[var(--text-secondary)]">
            <span>Conversation Transcript</span>
            {selectedTask && (
              <span className="text-rose-400 font-mono">
                Cutoff active at turn T{selectedTask.context_cutoff}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {conversation.messages.map((m: any) => {
              const isUser = m.role === "user";
              const isEvidence = selectedTask?.evidence_message_ids?.includes(
                m.message_id,
              );
              const isPastCutoff =
                selectedTask && m.position > selectedTask.context_cutoff;
              const isSelected = selectedMessagePos === m.position;

              return (
                <div
                  key={m.message_id}
                  id={`msg_${m.position}`}
                  onClick={() => setSelectedMessagePos(m.position)}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? "ring-2 ring-cyan-400 border-cyan-400"
                      : isEvidence
                        ? "border-amber-400/60 bg-amber-500/5 ring-1 ring-amber-400/30"
                        : isPastCutoff
                          ? "opacity-35 border-dashed border-[var(--border)] bg-[var(--background)]"
                          : "border-[var(--border)] bg-[var(--surface-elevated)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)] mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {isUser ? (
                        <User className="h-3 w-3 text-cyan-400" />
                      ) : (
                        <Bot className="h-3 w-3 text-violet-400" />
                      )}
                      <span
                        className={
                          isUser
                            ? "text-cyan-400 font-semibold"
                            : "text-violet-400 font-semibold"
                        }
                      >
                        {m.role.toUpperCase()} • T{m.position}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isEvidence && (
                        <span className="rounded bg-amber-400/20 text-amber-300 px-1.5 py-0.5 text-[9px] font-bold">
                          GROUND TRUTH EVIDENCE
                        </span>
                      )}
                      {isPastCutoff && (
                        <span className="rounded bg-rose-500/20 text-rose-300 px-1.5 py-0.5 text-[9px] font-bold">
                          PAST CUTOFF (MASKED)
                        </span>
                      )}
                      <span>{m.token_counts?.approx || 20} tok</span>
                    </div>
                  </div>

                  <p className="text-[var(--text-primary)] text-xs leading-relaxed whitespace-pre-wrap">
                    {m.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Selected Task & Evaluation Trace Inspector (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs h-[720px] overflow-y-auto">
          {selectedTask ? (
            <div className="flex flex-col gap-4">
              <div className="border-b border-[var(--border)] pb-3">
                <span className="rounded bg-amber-400/10 text-amber-400 px-2 py-0.5 font-mono text-[10px] font-semibold border border-amber-400/20">
                  {selectedTask.task_type}
                </span>
                <h4 className="font-semibold text-sm text-[var(--text-primary)] mt-2">
                  {selectedTask.question}
                </h4>
                <div className="flex items-center gap-2 font-mono text-[10px] text-[var(--text-secondary)] mt-1">
                  <span>Difficulty: {selectedTask.difficulty}</span>
                  <span>•</span>
                  <span>Cutoff: Turn {selectedTask.context_cutoff}</span>
                </div>
              </div>

              {/* Reference Expected Answer */}
              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-[11px] text-[var(--text-secondary)] uppercase tracking-wider">
                  Ground Truth Reference Answer
                </span>
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-300 font-mono text-xs leading-relaxed">
                  {selectedTask.reference_answer}
                </div>
              </div>

              {/* Accepted Variants */}
              {selectedTask.accepted_answers &&
                selectedTask.accepted_answers.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                      Accepted Normalizations:
                    </span>
                    <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                      {selectedTask.accepted_answers.map((a: string) => (
                        <span
                          key={a}
                          className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[var(--text-secondary)] border border-[var(--border)]"
                        >
                          &quot;{a}&quot;
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              {/* Evidence Messages Required */}
              <div className="flex flex-col gap-1.5 border-t border-[var(--border)] pt-3">
                <span className="font-semibold text-[11px] text-[var(--text-secondary)] uppercase tracking-wider">
                  Required Evidence Messages
                </span>
                <div className="flex flex-col gap-1">
                  {selectedTask.evidence_message_ids?.map((mid: string) => (
                    <div
                      key={mid}
                      className="flex items-center justify-between rounded bg-[var(--surface-elevated)] p-2 font-mono text-[11px] border border-[var(--border)]"
                    >
                      <span className="text-amber-400 font-semibold">
                        {mid}
                      </span>
                      <button
                        onClick={() => {
                          const evMsg = conversation.messages.find(
                            (m: any) => m.message_id === mid,
                          );
                          if (evMsg) {
                            setSelectedMessagePos(evMsg.position);
                            document
                              .getElementById(`msg_${evMsg.position}`)
                              ?.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        className="text-cyan-400 hover:underline text-[10px]"
                      >
                        Jump to Turn
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rubric */}
              {selectedTask.evaluation_rubric && (
                <div className="flex flex-col gap-1 border-t border-[var(--border)] pt-3">
                  <span className="font-semibold text-[11px] text-[var(--text-secondary)] uppercase tracking-wider">
                    Evaluation Rubric
                  </span>
                  <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                    {selectedTask.evaluation_rubric}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[var(--text-secondary)] font-mono">
              Select an evaluation task from the left panel to inspect evidence
              and answers.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
