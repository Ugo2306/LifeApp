import { cn } from "@/lib/utils";
import {
  LOAD_MAX,
  LOAD_THRESHOLD_HIGH,
  LOAD_THRESHOLD_LOW,
  loadBucket,
} from "@/lib/logic/workout-load";

export function LoadGauge({ score }: { score: number }) {
  const bucket = loadBucket(score);
  const pct = Math.min(100, (score / LOAD_MAX) * 100);

  const tint =
    bucket === "high"
      ? "hsl(var(--destructive))"
      : bucket === "low"
        ? "hsl(220 70% 60%)"
        : "hsl(var(--primary))";

  const label =
    bucket === "high" ? "Charge élevée" : bucket === "low" ? "Charge faible" : "Charge équilibrée";

  return (
    <section className="glass rounded-3xl p-5 space-y-3">
      <header className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Charge cette semaine</h2>
        <span
          className={cn(
            "text-[11px] uppercase tracking-wider font-medium",
            bucket === "high" && "text-destructive",
            bucket === "low" && "text-blue-400",
            bucket === "normal" && "text-primary",
          )}
        >
          {label}
        </span>
      </header>
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="display-sm text-3xl tabular-nums">{score}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            / {LOAD_MAX}
          </span>
        </div>
        <div className="relative h-2.5 rounded-full bg-muted/60 overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: tint }}
          />
          <span
            className="absolute top-0 bottom-0 w-px bg-foreground/20"
            style={{ left: `${(LOAD_THRESHOLD_LOW / LOAD_MAX) * 100}%` }}
          />
          <span
            className="absolute top-0 bottom-0 w-px bg-foreground/20"
            style={{ left: `${(LOAD_THRESHOLD_HIGH / LOAD_MAX) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
          <span>0</span>
          <span>{LOAD_THRESHOLD_LOW}</span>
          <span>{LOAD_THRESHOLD_HIGH}</span>
          <span>{LOAD_MAX}</span>
        </div>
      </div>
    </section>
  );
}
