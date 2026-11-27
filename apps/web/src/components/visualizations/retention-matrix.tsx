"use client";

import { AlertOctagon, Check, HelpCircle, Minus, X } from "lucide-react";
import { useState } from "react";

interface CellData {
  score: number | null;
  status: string;
  prediction?: string;
  error_type?: string;
  latency_ms?: number;
}

interface Column {
  column_id: string;
  strategy_id: string;
  model_id: string;
  name: string;
}

interface Row {
  task_id: string;
  task_type: string;
  question: string;
  difficulty: string;
  context_cutoff: number;
  cells: Record<string, CellData>;
}

interface RetentionMatrixProps {
  columns: Column[];
  rows: Row[];
}

export function RetentionMatrix({ columns, rows }: RetentionMatrixProps) {
  const [selectedCell, setSelectedCell] = useState<{
    row: Row;
    col: Column;
    cell: CellData;
  } | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const filteredRows =
    filterCategory === "all"
      ? rows
      : rows.filter((r) => r.task_type === filterCategory);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "correct":
      case "abstained_correct":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:border-emerald-400";
      case "partial":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30 hover:border-amber-400";
      case "incorrect":
        return "bg-rose-500/20 text-rose-400 border-rose-500/30 hover:border-rose-400";
      default:
        return "bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border)]";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "correct":
      case "abstained_correct":
        return <Check className="h-3 w-3" />;
      case "partial":
        return <Minus className="h-3 w-3" />;
      case "incorrect":
        return <X className="h-3 w-3" />;
      default:
        return <HelpCircle className="h-3 w-3 opacity-30" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-xs">
        <div>
          <h3 className="font-semibold text-sm text-[var(--text-primary)]">
            Context Retention Matrix
          </h3>
          <p className="text-[var(--text-secondary)]">
            Task-level evaluation heatmap across context strategies & models
          </p>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-secondary)] text-[11px]">
            Filter Category:
          </span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded bg-[var(--surface-elevated)] px-2.5 py-1 text-xs text-[var(--text-primary)] border border-[var(--border)] focus:outline-none"
          >
            <option value="all">All Categories ({rows.length})</option>
            <option value="fact_retrieval">Fact Retrieval</option>
            <option value="constraint_tracking">Constraint Tracking</option>
            <option value="temporal_ordering">Temporal Ordering</option>
            <option value="entity_resolution">Entity Resolution</option>
            <option value="contradiction_detection">
              Contradiction Detection
            </option>
          </select>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
              <th className="py-2 px-3 font-medium min-w-[220px]">
                Benchmark Task
              </th>
              <th className="py-2 px-2 font-medium w-24">Type</th>
              {columns.map((c) => (
                <th
                  key={c.column_id}
                  className="py-2 px-2 font-medium text-center font-mono text-[11px] min-w-[110px]"
                >
                  {c.strategy_id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filteredRows.map((row) => (
              <tr
                key={row.task_id}
                className="hover:bg-[var(--surface-elevated)]/40 transition-colors"
              >
                <td className="py-2.5 px-3">
                  <div className="font-medium text-[var(--text-primary)] line-clamp-1">
                    {row.question}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                    {row.task_id} • cutoff turn {row.context_cutoff}
                  </div>
                </td>
                <td className="py-2.5 px-2">
                  <span className="rounded bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-cyan-400 border border-[var(--border)]">
                    {row.task_type.split("_")[0]}
                  </span>
                </td>
                {columns.map((col) => {
                  const cell = row.cells[col.column_id] || {
                    score: null,
                    status: "not_evaluated",
                  };
                  return (
                    <td key={col.column_id} className="py-2.5 px-2 text-center">
                      <button
                        onClick={() => setSelectedCell({ row, col, cell })}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-all ${getStatusColor(
                          cell.status,
                        )}`}
                        title={`Score: ${cell.score ?? "N/A"}`}
                      >
                        {getStatusIcon(cell.status)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Drilldown Drawer for selected cell */}
      {selectedCell && (
        <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-4 text-xs flex flex-col gap-2 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
            <span className="font-semibold text-sm text-[var(--text-primary)]">
              Evaluation Trace Detail
            </span>
            <button
              onClick={() => setSelectedCell(null)}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-[var(--text-secondary)] block text-[11px]">
                Question:
              </span>
              <p className="font-medium text-[var(--text-primary)]">
                {selectedCell.row.question}
              </p>
            </div>
            <div>
              <span className="text-[var(--text-secondary)] block text-[11px]">
                Strategy & Model:
              </span>
              <p className="font-mono text-cyan-400">
                {selectedCell.col.strategy_id} • {selectedCell.col.model_id}
              </p>
            </div>
            <div className="md:col-span-2">
              <span className="text-[var(--text-secondary)] block text-[11px]">
                Model Prediction:
              </span>
              <div className="mt-1 rounded bg-[var(--background)] p-2.5 font-mono text-xs text-[var(--text-primary)] border border-[var(--border)]">
                {selectedCell.cell.prediction ||
                  "No prediction trace available."}
              </div>
            </div>
            {selectedCell.cell.error_type && (
              <div className="md:col-span-2 flex items-center gap-2 text-rose-400 font-mono text-xs">
                <AlertOctagon className="h-4 w-4" />
                <span>Classified Failure: {selectedCell.cell.error_type}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
