import { Award, Flame, Sparkles } from "lucide-react";
import {
  monthlyHistory,
  perHabitStatsInRange,
  yearHeatmap,
  yearSummary,
} from "@/lib/habits/stats";
import type { Habit, HabitLog } from "@/lib/types";
import {
  endOfYear,
  startOfDay,
  startOfYear,
} from "@/lib/utils";
import { Ring } from "@/components/completion-rings";
import { YearHeatmap } from "@/components/year-heatmap";
import { HabitProgressList } from "@/components/habit-progress-list";
import { StatPill } from "@/components/stat-pill";
import { cn } from "@/lib/utils";

export function YearView({
  habits,
  allLogs,
}: {
  habits: Habit[];
  allLogs: HabitLog[];
}) {
  const today = startOfDay(new Date());
  const year = today.getFullYear();
  const summary = yearSummary(habits, allLogs, today);
  const heatmap = yearHeatmap(habits, allLogs, today);
  const months = monthlyHistory(habits, allLogs, year);

  const start = startOfYear(today);
  const end = endOfYear(today);
  const perHabit = perHabitStatsInRange(habits, allLogs, start, end);

  return (
    <div className="space-y-6 view-enter">
      <header className="pt-2 pb-1 space-y-2">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          {year}
        </p>
        <h1 className="display text-[3rem]">
          This <br />
          <span className="text-muted-foreground/80">Year.</span>
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Ring
          value={summary.rate}
          label={`Année ${year}`}
          sublabel={`${summary.completed} / ${summary.scheduled}`}
          color="hsl(var(--primary))"
          glow
        />
        <div className="glass rounded-3xl p-4 flex flex-col justify-center gap-1">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Total cumulé
          </span>
          <p className="display text-3xl tabular-nums">{summary.completed}</p>
          <p className="text-xs text-muted-foreground">complétions cette année</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatPill
          label="Streak record"
          value={summary.longestStreak}
          icon={<Flame size={12} />}
          hint={`jour${summary.longestStreak > 1 ? "s" : ""}`}
          accent="primary"
        />
        <StatPill
          label="Perfect days"
          value={summary.perfectDays}
          icon={<Sparkles size={12} />}
          hint={`/ ${summary.daysActive}`}
        />
        <StatPill
          label="Best month"
          value={summary.bestMonth ? summary.bestMonth.label : "—"}
          icon={<Award size={12} />}
          hint={
            summary.bestMonth ? `${summary.bestMonth.rate}%` : undefined
          }
          accent="primary"
        />
      </div>

      <section className="glass rounded-3xl p-5 space-y-4">
        <header className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Activité {year}</h2>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span>moins</span>
            <Legend value={0.2} />
            <Legend value={0.5} />
            <Legend value={0.8} />
            <Legend value={1} />
            <span>plus</span>
          </div>
        </header>
        <YearHeatmap cells={heatmap} />
      </section>

      <section className="glass rounded-3xl p-5 space-y-4">
        <header className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Mois par mois</h2>
        </header>
        <div className="flex items-end gap-1.5 h-32">
          {months.map((m) => {
            const h = Math.max(m.rate, m.scheduled === 0 ? 0 : 4);
            return (
              <div
                key={m.monthIndex}
                className="flex-1 flex flex-col items-center gap-1.5 min-w-0"
              >
                <div
                  className="flex-1 w-full flex items-end"
                  title={`${m.label}: ${m.rate}%`}
                >
                  <div
                    className={cn(
                      "w-full rounded-md transition-all",
                      m.isCurrent ? "bg-primary" : "bg-foreground/15",
                      m.scheduled === 0 && "bg-muted/40",
                    )}
                    style={{
                      height: `${h}%`,
                      boxShadow: m.isCurrent
                        ? "0 0 16px hsl(var(--primary) / 0.4)"
                        : undefined,
                    }}
                  />
                </div>
                <p
                  className={cn(
                    "text-[10px] tabular-nums",
                    m.isCurrent
                      ? "text-foreground font-medium"
                      : "text-muted-foreground/70",
                  )}
                >
                  {m.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {perHabit.length > 0 && (
        <HabitProgressList stats={perHabit} title="Top habitudes · année" />
      )}
    </div>
  );
}

function Legend({ value }: { value: number }) {
  return (
    <span
      className="h-3 w-3 rounded-[3px]"
      style={{
        backgroundColor: `hsl(var(--primary) / ${Math.max(0.1, value)})`,
      }}
    />
  );
}
