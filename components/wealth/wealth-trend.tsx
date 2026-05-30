import type { WealthSnapshot } from "@/lib/types/wealth";

export function WealthTrend({
  snapshots,
}: {
  snapshots: WealthSnapshot[];
}) {
  if (snapshots.length < 2) return null;

  const w = 320;
  const h = 100;
  const padX = 4;
  const padY = 10;

  const values = snapshots.map((s) => s.total);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = snapshots.map((s, i) => {
    const x = padX + (i / (snapshots.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (s.total - min) / range) * (h - padY * 2);
    return { x, y, total: s.total, date: s.date };
  });

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const fill = `${path} L${points[points.length - 1].x.toFixed(1)} ${h} L${points[0].x.toFixed(1)} ${h} Z`;

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-24"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="wealth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.45" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fill} fill="url(#wealth-fill)" />
        <path
          d={path}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="3"
          fill="hsl(var(--primary))"
        />
      </svg>
      <div className="flex justify-between text-[10px] text-[hsl(var(--card-foreground))]/55 tabular-nums">
        <span>{snapshots[0].date}</span>
        <span>{snapshots[snapshots.length - 1].date}</span>
      </div>
    </div>
  );
}
