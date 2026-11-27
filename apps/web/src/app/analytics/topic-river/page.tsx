import { TopicRiver } from "@/components/visualizations/topic-river";
import { fetchApi } from "@/lib/api";
import { Waves } from "lucide-react";

export default async function TopicRiverPage() {
  const data = await fetchApi<any>("/api/v1/analytics/topic-river");

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <Waves className="h-5 w-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Conversation Topic River
          </h1>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Streamgraph visualization tracing topic emergence, continuous
          duration, and re-entry after unrelated discussions throughout long
          conversations.
        </p>
      </div>

      <TopicRiver topics={data.topics || []} timeline={data.timeline || []} />
    </div>
  );
}
