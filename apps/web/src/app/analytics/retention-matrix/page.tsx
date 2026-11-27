import { RetentionMatrix } from "@/components/visualizations/retention-matrix";
import { fetchApi } from "@/lib/api";
import { BarChart3 } from "lucide-react";

export default async function RetentionMatrixPage() {
  const data = await fetchApi<any>("/api/v1/analytics/retention-matrix");

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Context Retention Matrix
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Interactive task-level matrix mapping evaluation correctness, partial
          matches, and failure classifications across context management
          techniques.
        </p>
      </div>

      <RetentionMatrix columns={data.columns || []} rows={data.rows || []} />
    </div>
  );
}
