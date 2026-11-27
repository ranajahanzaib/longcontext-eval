import { fetchApi } from "@/lib/api";
import { ArrowRight, ShieldCheck, Tag } from "lucide-react";
import Link from "next/link";

export default async function ExplorePage() {
  const data = await fetchApi<any>("/api/v1/conversations");
  const conversations = data.conversations || [];

  return (
    <div className="flex flex-col gap-6 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Conversation Explorer
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Search and investigate eligible multi-turn conversations featuring
          evolving requirements, temporal events, and distributed evidence.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {conversations.map((c: any) => (
          <div
            key={c.conversation_id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-colors shadow-sm"
          >
            <div className="flex flex-col gap-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-cyan-400">
                  {c.conversation_id}
                </span>
                <span className="text-[var(--text-secondary)] text-[10px]">
                  •
                </span>
                <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)] border border-[var(--border)]">
                  {c.source_dataset}
                </span>
                <span className="flex items-center gap-1 rounded bg-emerald-500/10 text-emerald-400 px-2 py-0.5 text-[10px] font-mono border border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3" />
                  <span>Privacy Approved</span>
                </span>
              </div>

              <p className="text-xs text-[var(--text-primary)] line-clamp-2 italic leading-relaxed">
                &ldquo;{c.first_message_preview}&rdquo;
              </p>

              {/* Topics tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {c.topics?.map((topic: string) => (
                  <span
                    key={topic}
                    className="inline-flex items-center gap-1 rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)] border border-[var(--border)]"
                  >
                    <Tag className="h-2.5 w-2.5 opacity-60" />
                    <span>{topic}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-3 shrink-0 w-full sm:w-auto border-t sm:border-t-0 border-[var(--border)] pt-3 sm:pt-0">
              <div className="flex items-center gap-3 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                <div>
                  <span className="text-[var(--text-primary)] font-bold">
                    {c.message_count}
                  </span>{" "}
                  turns
                </div>
                <span>•</span>
                <div>
                  <span className="text-[var(--text-primary)] font-bold">
                    {c.token_count?.toLocaleString()}
                  </span>{" "}
                  tokens
                </div>
              </div>

              <Link
                href={`/conversations/${c.conversation_id}`}
                className="flex items-center gap-1.5 rounded-lg bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-cyan-300 border border-[var(--border)] hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all"
              >
                <span>Investigate</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
