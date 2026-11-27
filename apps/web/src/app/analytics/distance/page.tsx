import { EvidenceDistanceChart } from "@/components/visualizations/evidence-distance-chart";
import { fetchApi } from "@/lib/api";
import { Activity } from "lucide-react";

export default async function EvidenceDistancePage() {
  const data = await fetchApi<any>("/api/v1/analytics/evidence-distance");
  const curves = data.curves || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Evidence Distance Observatory
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Analyze how retrieval accuracy degrades as the distance between the
          question and the supporting evidence increases across conversational
          turns.
        </p>
      </div>

      <EvidenceDistanceChart curves={curves} />
    </div>
  );
}
