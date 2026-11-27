"use client";

import { useMemo, useRef, useState } from "react";

export interface MemoryNode {
  message_id: string;
  position: number;
  role: "user" | "assistant" | "system" | "tool";
  tokens: number;
  preview: string;
  topic_ids?: string[];
}

export interface EvidenceConnection {
  task_id: string;
  task_type: string;
  question: string;
  evidence_message_id: string;
  context_cutoff: number;
  difficulty: string;
}

interface ConversationMemoryMapProps {
  conversationId: string;
  nodes: MemoryNode[];
  evidenceConnections: EvidenceConnection[];
  selectedMessagePos?: number;
  selectedTaskId?: string;
  onSelectMessage?: (position: number) => void;
  onSelectTask?: (taskId: string) => void;
  retrievedMessageIds?: string[];
  cutoffPos?: number;
}

export function ConversationMemoryMap({
  conversationId,
  nodes,
  evidenceConnections,
  selectedMessagePos,
  selectedTaskId,
  onSelectMessage,
  onSelectTask,
  retrievedMessageIds = [],
  cutoffPos,
}: ConversationMemoryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<MemoryNode | null>(null);

  const totalMessages = nodes.length;
  const maxTokens = useMemo(
    () => Math.max(...nodes.map((n) => n.tokens), 50),
    [nodes],
  );

  // Width calculation
  const nodeWidth = 20;
  const gap = 12;
  const padding = 32;
  const svgWidth = Math.max(
    800,
    padding * 2 + totalMessages * (nodeWidth + gap),
  );
  const svgHeight = 220;
  const baselineY = 150;

  // Active task's evidence
  const activeTask = useMemo(() => {
    return (
      evidenceConnections.find((c) => c.task_id === selectedTaskId) ||
      evidenceConnections[0]
    );
  }, [evidenceConnections, selectedTaskId]);

  return (
    <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm overflow-hidden flex flex-col gap-3">
      {/* Header controls & legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-[var(--text-primary)]">
            Conversation Memory Map
          </span>
          <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-cyan-400 border border-[var(--border)]">
            {nodes.length} turns
          </span>
          <span className="text-[var(--text-secondary)] hidden sm:inline">
            • Horizontal turn timeline & semantic connections
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
            <span>User</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-400"></span>
            <span>Assistant</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-amber-400/30"></span>
            <span>Ground Truth Evidence</span>
          </div>
          {cutoffPos !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-0.5 bg-rose-500"></span>
              <span>Context Cutoff</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive SVG Timeline */}
      <div
        ref={containerRef}
        className="w-full overflow-x-auto overflow-y-hidden pb-2 scrollbar-thin select-none"
      >
        <svg width={svgWidth} height={svgHeight} className="overflow-visible">
          {/* Subtle grid line */}
          <line
            x1={padding}
            y1={baselineY}
            x2={svgWidth - padding}
            y2={baselineY}
            stroke="var(--border)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Evidence Arcs connecting Evidence to Context Cutoff */}
          {evidenceConnections.map((conn, idx) => {
            const evNode = nodes.find(
              (n) => n.message_id === conn.evidence_message_id,
            );
            if (!evNode) return null;

            const isSelected = selectedTaskId === conn.task_id;
            const x1 =
              padding + evNode.position * (nodeWidth + gap) + nodeWidth / 2;
            const targetPos = Math.min(conn.context_cutoff, totalMessages - 1);
            const x2 = padding + targetPos * (nodeWidth + gap) + nodeWidth / 2;
            const arcHeight = Math.min(
              100,
              Math.max(30, Math.abs(x2 - x1) * 0.25),
            );
            const y1 = baselineY - 30;
            const y2 = baselineY - 10;
            const midX = (x1 + x2) / 2;
            const midY = baselineY - arcHeight - 30;

            const pathD = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;

            return (
              <g
                key={`${conn.task_id}_${idx}`}
                className="cursor-pointer"
                onClick={() => onSelectTask?.(conn.task_id)}
              >
                <path
                  d={pathD}
                  fill="none"
                  stroke={isSelected ? "#FBBF24" : "rgba(167, 139, 250, 0.3)"}
                  strokeWidth={isSelected ? 2.5 : 1}
                  strokeDasharray={isSelected ? "none" : "3 3"}
                  className="transition-all hover:stroke-amber-400 hover:stroke-[2px]"
                />
                {isSelected && (
                  <circle
                    cx={midX}
                    cy={midY + 10}
                    r="4"
                    fill="#FBBF24"
                    className="animate-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* Message Timeline Nodes */}
          {nodes.map((node) => {
            const x = padding + node.position * (nodeWidth + gap);
            const isUser = node.role === "user";
            const barHeight = Math.max(16, (node.tokens / maxTokens) * 75);
            const y = isUser ? baselineY - barHeight - 4 : baselineY + 4;

            const isSelected = selectedMessagePos === node.position;
            const isEvidence =
              activeTask?.evidence_message_id === node.message_id;
            const isRetrieved = retrievedMessageIds.includes(node.message_id);
            const isPastCutoff =
              cutoffPos !== undefined && node.position > cutoffPos;

            return (
              <g
                key={node.message_id}
                transform={`translate(${x}, 0)`}
                className="cursor-pointer transition-transform hover:scale-105"
                onClick={() => onSelectMessage?.(node.position)}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Node length bar */}
                <rect
                  x="0"
                  y={y}
                  width={nodeWidth}
                  height={barHeight}
                  rx="4"
                  fill={
                    isEvidence
                      ? "#FBBF24"
                      : isUser
                        ? isPastCutoff
                          ? "#1E293B"
                          : "#38BDF8"
                        : isPastCutoff
                          ? "#1E293B"
                          : "#A78BFA"
                  }
                  opacity={isPastCutoff ? 0.35 : isEvidence ? 1 : 0.85}
                  stroke={
                    isSelected
                      ? "#FFFFFF"
                      : isEvidence
                        ? "#FBBF24"
                        : "transparent"
                  }
                  strokeWidth={isSelected ? 2 : 1}
                  className="transition-all"
                />

                {/* Position dot on baseline */}
                <circle
                  cx={nodeWidth / 2}
                  cy={baselineY}
                  r={isSelected ? 5 : isEvidence ? 4.5 : 3}
                  fill={isEvidence ? "#FBBF24" : isUser ? "#38BDF8" : "#A78BFA"}
                  stroke="var(--surface)"
                  strokeWidth="1.5"
                />

                {/* Turn number text */}
                <text
                  x={nodeWidth / 2}
                  y={baselineY + (isUser ? -barHeight - 12 : barHeight + 20)}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {node.position}
                </text>

                {/* Evidence badge ring */}
                {isEvidence && (
                  <circle
                    cx={nodeWidth / 2}
                    cy={baselineY}
                    r="8"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    className="animate-spin"
                    style={{
                      transformOrigin: `${nodeWidth / 2}px ${baselineY}px`,
                      animationDuration: "8s",
                    }}
                  />
                )}
              </g>
            );
          })}

          {/* Context cutoff vertical indicator */}
          {cutoffPos !== undefined && (
            <g
              transform={`translate(${padding + cutoffPos * (nodeWidth + gap) + nodeWidth + gap / 2}, 0)`}
            >
              <line
                x1="0"
                y1="15"
                x2="0"
                y2={svgHeight - 15}
                stroke="#F43F5E"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <rect
                x="-35"
                y="6"
                width="70"
                height="18"
                rx="3"
                fill="#F43F5E"
              />
              <text
                x="0"
                y="18"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                CUTOFF T{cutoffPos}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Hover preview tooltip drawer */}
      {hoveredNode && (
        <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5 text-xs">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold">
            T{hoveredNode.position}
          </div>
          <div className="flex-1 space-y-0.5">
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span
                className={
                  hoveredNode.role === "user"
                    ? "text-cyan-400 font-bold"
                    : "text-violet-400 font-bold"
                }
              >
                {hoveredNode.role.toUpperCase()}
              </span>
              <span className="text-[var(--text-secondary)]">
                • {hoveredNode.tokens} approx tokens
              </span>
            </div>
            <p className="line-clamp-2 text-[var(--text-primary)] text-xs">
              {hoveredNode.preview}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
