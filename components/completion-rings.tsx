type RingProps = {
  value: number;
  label: string;
  sublabel: string;
  color: string;
  glow?: boolean;
};

export function CompletionRings({
  weekRate,
  weekDone,
  weekTotal,
  dayRate,
  dayDone,
  dayTotal,
}: {
  weekRate: number;
  weekDone: number;
  weekTotal: number;
  dayRate: number;
  dayDone: number;
  dayTotal: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Ring
        value={weekRate}
        label="Cette semaine"
        sublabel={`${weekDone} / ${weekTotal}`}
        color="hsl(var(--primary))"
      />
      <Ring
        value={dayRate}
        label="Aujourd'hui"
        sublabel={`${dayDone} / ${dayTotal}`}
        color="#60a5fa"
        glow
      />
    </div>
  );
}

export function Ring({ value, label, sublabel, color, glow }: RingProps) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = c * (1 - clamped / 100);

  return (
    <div className="glass rounded-3xl p-4 flex items-center gap-3">
      <div className="relative flex-none">
        <svg width="76" height="76" viewBox="0 0 100 100" className="-rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="hsl(var(--muted) / 0.5)"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 600ms cubic-bezier(0.2, 0.8, 0.2, 1)",
              filter: glow ? `drop-shadow(0 0 6px ${color}80)` : undefined,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-semibold tabular-nums tracking-tight">
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{label}</p>
        <p className="text-xs text-muted-foreground tabular-nums">{sublabel}</p>
      </div>
    </div>
  );
}
