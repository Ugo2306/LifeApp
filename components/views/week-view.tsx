import { TrendingUp, TrendingDown, Minus, Flame, Target } from "lucide-react";
import {
  consecutiveDayStreak,
  perHabitStatsInRange,
  weeklyHistory,
  weekTimeline,
} from "@/lib/habits/stats";
import type { Habit, HabitLog } from "@/lib/types";
import { addDays, MONTH_FULL_FR, startOfWeek } from "@/lib/utils";
import { Ring } from "@/components/completion-rings";
import { WeekTimeline } from "@/components/week-timeline";
import { WeekEvolution } from "@/components/week-evolution";
import { HabitProgressList } from "@/components/habit-progress-list";
import { StatPill } from "@/components/stat-pill";

export function WeekView({
  habits,
  allLogs,
}: {
  habits: Habit[];
  allLogs: HabitLog[];
}) {
  const days = weekTimeline(habits, allLogs);
  const weeks = weeklyHistory(habits, allLogs, 8);
  const streak = consecutiveDayStreak(days);

  const weekDone = days
    .filter((d) => !d.isFuture)
    .reduce((s, d) => s + d.completed, 0);
  const weekTotal = days
    .filter((d) => !d.isFuture)
    .reduce((s, d) => s + d.scheduled, 0);
  const weekRate = weekTotal === 0 ? 0 : Math.round((weekDone / weekTotal) * 100);

  const previous = weeks[weeks.length - 2];
  const delta = previous && previous.scheduled > 0 ? weekRate - previous.rate : 0;
  const TrendIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;

  const weekStart = startOfWeek(new Date());
  const weekEnd = addDays(weekStart, 6);
  const monthName = MONTH_FULL_FR[weekStart.getMonth()];
  const dateRange = `${weekStart.getDate()} – ${weekEnd.getDate()} ${monthName}`;

  const perfectDays = days.filter((d) => d.scheduled > 0 && d.ratio === 1).length;

  const perHabit = perHabitStatsInRange(habits, allLogs, weekStart, weekEnd);

  return (
    <div className="space-y-6 view-enter">
      <header className="pt-2 pb-1 space-y-2">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          {dateRange}
        </p>
        <h1 className="display text-[3rem]">
          This <br />
          <span className="text-muted-foreground/80">Week.</span>
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Ring
          value={weekRate}
          label="Cette semaine"
          sublabel={`${weekDone} / ${weekTotal}`}
          color="hsl(var(--primary))"
          glow
        />
        <Ring
          value={previous?.rate ?? 0}
          label="Semaine passée"
          sublabel={previous ? `${previous.completed} / ${previous.scheduled}` : "—"}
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
          label="Streak"
          value={streak}
          icon={<Flame size={12} />}
          hint={`jour${streak > 1 ? "s" : ""}`}
          accent={streak > 0 ? "primary" : "neutral"}
        />
        <StatPill
          label="Perfect"
          value={`${perfectDays}/7`}
          icon={<Target size={12} />}
          hint="100%"
        />
      </div>

      <WeekTimeline days={days} streak={streak} />

      <WeekEvolution weeks={weeks} title="8 dernières semaines" />

      {perHabit.length > 0 && (
        <HabitProgressList stats={perHabit} title="Par habitude" />
      )}
    </div>
  );
}
