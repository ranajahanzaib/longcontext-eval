"use client";

interface CurvePoint {
  bucket: string;
  accuracy: number;
  sample_size: number;
}

interface DistanceCurve {
  strategy_id: string;
  model_id: string;
  points: CurvePoint[];
}

interface EvidenceDistanceChartProps {
  curves: DistanceCurve[];
}

export function EvidenceDistanceChart({ curves }: EvidenceDistanceChartProps) {
  const buckets = ["1-5", "6-15", "16-30", "30+"];
  const colors = ["#43D9E8", "#A78BFA", "#34D399", "#FBBF24"];

  const width = 640;
  const height = 260;
  const padding = { top: 30, right: 30, bottom: 40, left: 50 };

  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const getX = (idx: number) =>
    padding.left + (idx / (buckets.length - 1)) * innerWidth;
  const getY = (acc: number) => padding.top + (1.0 - acc) * innerHeight;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 text-xs">
        <div>
          <h3 className="font-semibold text-sm text-[var(--text-primary)]">
            Evidence Distance Observatory
          </h3>
          <p className="text-[var(--text-secondary)]">
            Accuracy degradation as supporting evidence becomes more distant
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          {curves.map((c, i) => (
            <div key={c.strategy_id} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: colors[i % colors.length] }}
              ></span>
              <span className="text-[var(--text-secondary)]">
                {c.strategy_id}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full overflow-x-auto flex justify-center py-2">
        <svg
          width={width}
          height={height}
          className="select-none overflow-visible"
        >
          {/* Y Axis Grid lines */}
          {[0.0, 0.25, 0.5, 0.75, 1.0].map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={padding.left - 10}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--text-secondary)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {(val * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}

          {/* X Axis labels */}
          {buckets.map((b, idx) => {
            const x = getX(idx);
            return (
              <g key={b}>
                <line
                  x1={x}
                  y1={height - padding.bottom}
                  x2={x}
                  y2={height - padding.bottom + 5}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={height - padding.bottom + 18}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {b} turns
                </text>
              </g>
            );
          })}

          {/* Curves */}
          {curves.map((curve, cIdx) => {
            const color = colors[cIdx % colors.length];
            const pointsStr = curve.points
              .map((pt) => {
                const bIdx = buckets.indexOf(pt.bucket);
                if (bIdx === -1) return null;
                return `${getX(bIdx)},${getY(pt.accuracy)}`;
              })
              .filter(Boolean)
              .join(" ");

            return (
              <g key={curve.strategy_id}>
                <polyline
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  points={pointsStr}
                />
                {curve.points.map((pt) => {
                  const bIdx = buckets.indexOf(pt.bucket);
                  if (bIdx === -1) return null;
                  const x = getX(bIdx);
                  const y = getY(pt.accuracy);
                  return (
                    <g
                      key={pt.bucket}
                      className="transition-transform hover:scale-125"
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r="4.5"
                        fill={color}
                        stroke="var(--surface)"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-[11px] text-[var(--text-secondary)] font-mono">
        <span>
          X-axis: Distance in conversational turns between evidence and question
        </span>
        <span>Y-axis: Task accuracy</span>
      </div>
    </div>
  );
}
