import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { WeekMetric } from "@/lib/habits/stats";
import { cn } from "@/lib/utils";

export function WeekEvolution({
  weeks,
  title = "Évolution",
}: {
  weeks: WeekMetric[];
  title?: string;
}) {
  const current = weeks[weeks.length - 1];
  const previous = weeks[weeks.length - 2];

  let delta = 0;
  if (current && previous && previous.scheduled > 0) {
    delta = current.rate - previous.rate;
  }

  const TrendIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const trendColor =
    delta > 0
      ? "text-primary"
      : delta < 0
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <section className="glass rounded-3xl p-5 space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-sm font-medium">{title}</h2>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium",
            trendColor,
          )}
        >
          <TrendIcon size={14} />
          {delta > 0 ? "+" : ""}
          {delta}%
        </span>
      </header>

      <div className="flex items-end gap-1.5 h-24">
        {weeks.map((w) => {
          const h = Math.max(w.rate, w.scheduled === 0 ? 0 : 4);
          return (
            <div
              key={w.weekStart}
              className="flex-1 flex flex-col items-center gap-1.5 min-w-0"
            >
              <div
                className="flex-1 w-full flex items-end"
                title={`Semaine du ${w.label} — ${w.rate}%`}
              >
                <div
                  className={cn(
                    "w-full rounded-md transition-all",
                    w.isCurrent ? "bg-primary" : "bg-foreground/15",
                    w.scheduled === 0 && "bg-muted/40",
                  )}
                  style={{
                    height: `${h}%`,
                    boxShadow: w.isCurrent
                      ? "0 0 16px hsl(var(--primary) / 0.4)"
                      : undefined,
                  }}
                />
              </div>
              <p
                className={cn(
                  "text-[10px] tabular-nums",
                  w.isCurrent
                    ? "text-foreground font-medium"
                    : "text-muted-foreground/70",
                )}
              >
                {w.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
