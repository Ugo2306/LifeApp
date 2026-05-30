import {
  CATEGORY_COLOR,
  CATEGORY_LABEL_FR,
  type Account,
  type AccountCategory,
} from "@/lib/types/wealth";

export function AllocationDonut({
  accounts,
}: {
  accounts: Account[];
}) {
  const byCategory = new Map<AccountCategory, number>();
  let total = 0;
  for (const a of accounts) {
    byCategory.set(a.category, (byCategory.get(a.category) ?? 0) + a.value);
    total += a.value;
  }

  const rawSlices = Array.from(byCategory.entries())
    .map(([cat, value]) => ({
      cat,
      value,
      pct: total === 0 ? 0 : (value / total) * 100,
    }))
    .sort((a, b) => b.value - a.value);

  // Pre-compute cumulative offsets so we don't mutate during render.
  type Slice = (typeof rawSlices)[number] & { cumulative: number };
  const slices: Slice[] = rawSlices.reduce<Slice[]>((acc, s) => {
    const prev = acc[acc.length - 1];
    const cumulative = prev ? prev.cumulative + prev.pct : 0;
    acc.push({ ...s, cumulative });
    return acc;
  }, []);

  const cx = 50;
  const cy = 50;
  const r = 38;
  const stroke = 16;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-5">
      <div className="relative flex-none">
        <svg
          width="160"
          height="160"
          viewBox="0 0 100 100"
          className="-rotate-90"
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="hsl(var(--cocoa-deep) / 0.08)"
            strokeWidth={stroke}
          />
          {slices.map((s) => {
            const length = (s.pct / 100) * circumference;
            const offset = -((s.cumulative / 100) * circumference);
            return (
              <circle
                key={s.cat}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={CATEGORY_COLOR[s.cat]}
                strokeWidth={stroke}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-[hsl(var(--card-foreground))]/55">
            Total
          </span>
          <span className="display-sm text-xl tabular-nums">
            {formatCompact(total)}
          </span>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm flex-1 min-w-0">
        {slices.map((s) => (
          <li key={s.cat} className="flex items-center gap-2 min-w-0">
            <span
              className="h-2 w-2 rounded-full flex-none"
              style={{ backgroundColor: CATEGORY_COLOR[s.cat] }}
            />
            <span className="truncate flex-1">{CATEGORY_LABEL_FR[s.cat]}</span>
            <span className="text-[hsl(var(--card-foreground))]/55 tabular-nums">
              {Math.round(s.pct)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatCompact(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M€`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k€`;
  return `${n}€`;
}
