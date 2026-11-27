"use client";

interface Topic {
  id: string;
  title: string;
}

interface RiverItem {
  position: number;
  role: string;
  tokens: number;
  [topicId: string]: any;
}

interface TopicRiverProps {
  topics: Topic[];
  timeline: RiverItem[];
}

export function TopicRiver({ topics, timeline }: TopicRiverProps) {
  const colors = [
    "#43D9E8",
    "#A78BFA",
    "#34D399",
    "#FBBF24",
    "#F472B6",
    "#60A5FA",
  ];
  const width = 720;
  const height = 180;
  const padding = 32;

  const innerWidth = width - padding * 2;
  const stepX = innerWidth / Math.max(1, timeline.length - 1);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-2.5 text-xs">
        <div>
          <h3 className="font-semibold text-sm text-[var(--text-primary)]">
            Conversation Topic River
          </h3>
          <p className="text-[var(--text-secondary)]">
            Topic emergence, transitions, and recurrence across conversation
            history
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
          {topics.map((t, idx) => (
            <div key={t.id} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: colors[idx % colors.length] }}
              ></span>
              <span className="text-[var(--text-secondary)]">{t.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full overflow-x-auto py-2">
        <svg
          width={width}
          height={height}
          className="overflow-visible select-none"
        >
          {/* Base lines */}
          <line
            x1={padding}
            y1={height / 2}
            x2={width - padding}
            y2={height / 2}
            stroke="var(--border)"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Topic Streams */}
          {topics.map((topic, tIdx) => {
            const color = colors[tIdx % colors.length];
            const yOffset =
              ((tIdx - (topics.length - 1) / 2) / Math.max(1, topics.length)) *
              100;
            const cy = height / 2 + yOffset;

            return (
              <g key={topic.id}>
                {timeline.map((entry, idx) => {
                  const isActive = entry[topic.id] > 0;
                  if (!isActive) return null;
                  const x = padding + idx * stepX;
                  const r = Math.min(14, Math.max(4, (entry.tokens / 80) * 10));

                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={cy}
                      r={r}
                      fill={color}
                      opacity="0.8"
                      className="transition-all hover:opacity-100"
                    >
                      <title>{`Turn ${entry.position}: ${topic.title}`}</title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-[11px] text-[var(--text-secondary)] font-mono">
        <span>Bubble size indicates message token length</span>
        <span>Color tracks active topic assignment</span>
      </div>
    </div>
  );
}
