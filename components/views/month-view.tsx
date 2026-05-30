import { Award, Frown, Sparkles, TrendingDown, TrendingUp, Minus } from "lucide-react";
import {
  monthCalendar,
  monthSummary,
  perHabitStatsInRange,
} from "@/lib/habits/stats";
import type { Habit, HabitLog } from "@/lib/types";
import {
  endOfMonth,
  MONTH_FULL_FR,
  startOfDay,
  startOfMonth,
} from "@/lib/utils";
import { Ring } from "@/components/completion-rings";
import { MonthCalendar } from "@/components/month-calendar";
import { HabitProgressList } from "@/components/habit-progress-list";
import { StatPill } from "@/components/stat-pill";

export function MonthView({
  habits,
  allLogs,
}: {
  habits: Habit[];
  allLogs: HabitLog[];
}) {
  const today = startOfDay(new Date());
  const cells = monthCalendar(habits, allLogs, today);
  const summary = monthSummary(habits, allLogs, today);

  const start = startOfMonth(today);
  const end = endOfMonth(today);
  const monthName = MONTH_FULL_FR[today.getMonth()];

  const previousRef = new Date(today);
  previousRef.setDate(0);
  const previousSummary = monthSummary(habits, allLogs, previousRef);
  const delta =
    previousSummary.scheduled > 0 ? summary.rate - previousSummary.rate : 0;
  const TrendIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;

  const perHabit = perHabitStatsInRange(habits, allLogs, start, end);

  return (
    <div className="space-y-6 view-enter">
      <header className="pt-2 pb-1 space-y-2">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          {monthName} {today.getFullYear()}
        </p>
        <h1 className="display text-[3rem]">
          This <br />
          <span className="text-muted-foreground/80">Month.</span>
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Ring
          value={summary.rate}
          label="Ce mois-ci"
          sublabel={`${summary.completed} / ${summary.scheduled}`}
          color="hsl(var(--primary))"
          glow
        />
        <Ring
          value={previousSummary.rate}
          label="Mois précédent"
          sublabel={
            previousSummary.scheduled > 0
              ? `${previousSummary.completed} / ${previousSummary.scheduled}`
              : "—"
          }
          color="hsl(0 0% 70%)"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatPill
          label="Trend"
          value={`${delta > 0 ? "+" : ""}${delta}%`}
          icon={<TrendIcon size={12} />}
          accent={delta > 0 ? "primary" : delta < 0 ? "warning" : "neutral"}
        />
        <StatPill
          label="Perfect days"
          value={summary.perfectDays}
          icon={<Sparkles size={12} />}
          hint={`/ ${summary.daysActive}`}
          accent="primary"
        />
        <StatPill
          label="Total"
          value={summary.completed}
          hint={`sur ${summary.scheduled}`}
        />
      </div>

      <section className="glass rounded-3xl p-5 space-y-4">
        <header className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Calendrier</h2>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Legend value={0.2} />
            <Legend value={0.5} />
            <Legend value={0.8} />
            <Legend value={1} />
          </div>
        </header>
        <MonthCalendar cells={cells} />
      </section>

      <div className="grid grid-cols-2 gap-3">
        {summary.bestDay && (
          <DayHighlight
            label="Meilleur jour"
            iso={summary.bestDay.date}
            ratio={summary.bestDay.ratio}
            completed={summary.bestDay.completed}
            scheduled={summary.bestDay.scheduled}
            accent="primary"
            icon={<Award size={12} />}
          />
        )}
        {summary.hardestDay && summary.hardestDay.ratio < 1 && (
          <DayHighlight
            label="Plus difficile"
            iso={summary.hardestDay.date}
            ratio={summary.hardestDay.ratio}
            completed={summary.hardestDay.completed}
            scheduled={summary.hardestDay.scheduled}
            accent="warning"
            icon={<Frown size={12} />}
          />
        )}
      </div>

      {perHabit.length > 0 && (
        <HabitProgressList stats={perHabit} title="Par habitude · ce mois" />
      )}
    </div>
  );
}

function Legend({ value }: { value: number }) {
  return (
    <span
      className="h-3 w-3 rounded-[3px]"
      style={{ backgroundColor: `hsl(var(--primary) / ${Math.max(0.1, value)})` }}
    />
  );
}

function DayHighlight({
  label,
  iso,
  ratio,
  completed,
  scheduled,
  accent,
  icon,
}: {
  label: string;
  iso: string;
  ratio: number;
  completed: number;
  scheduled: number;
  accent: "primary" | "warning";
  icon: React.ReactNode;
}) {
  const date = new Date(iso);
  const formatted = date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const accentColor = accent === "primary" ? "text-primary" : "text-destructive";
  return (
    <div className="glass rounded-2xl p-4 space-y-1.5">
      <div
        className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider ${accentColor}`}
      >
        {icon}
        {label}
      </div>
      <p className="text-lg font-semibold tracking-tight">{formatted}</p>
      <p className="text-xs text-muted-foreground tabular-nums">
        {completed}/{scheduled} · {Math.round(ratio * 100)}%
      </p>
    </div>
  );
}
