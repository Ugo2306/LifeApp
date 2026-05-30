import Link from "next/link";
import { Plus, Flame, CheckCircle2, Clock, Sparkles } from "lucide-react";
import {
  consecutiveDayStreak,
  currentStreakOverall,
  dayMetric,
  weekTimeline,
} from "@/lib/habits/stats";
import type { Habit, HabitLog, HabitWithTodayLog } from "@/lib/types";
import { HabitCard } from "@/components/habit-card";

export function TodayView({
  habits,
  allLogs,
  habitsToday,
}: {
  habits: Habit[];
  allLogs: HabitLog[];
  habitsToday: HabitWithTodayLog[];
}) {
  const today = dayMetric(habits, allLogs, new Date());
  const days = weekTimeline(habits, allLogs);
  const weekStreak = consecutiveDayStreak(days);
  const overallStreak = currentStreakOverall(habits, allLogs);
  const streak = Math.max(weekStreak, overallStreak);

  const dayRate = today.scheduled === 0 ? 0 : Math.round(today.ratio * 100);
  const remaining = today.scheduled - today.completed;
  const upcoming = habitsToday.filter((h) => !h.completed_today);
  const done = habitsToday.filter((h) => h.completed_today);

  const hour = new Date().getHours();
  const greeting = greetingByHour(hour);
  const dateLabel = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="space-y-5 view-enter">
      <header className="pt-2 pb-1 space-y-2">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          {dateLabel}
        </p>
        <h1 className="display text-[3rem]">
          {greeting}
          <br />
          <span className="text-muted-foreground/80">Aujourd&apos;hui.</span>
        </h1>
        {today.scheduled > 0 ? (
          <p className="text-muted-foreground pt-1 text-sm">
            {remaining === 0
              ? "Tout est complété ✨"
              : `${remaining} habitude${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""}.`}
          </p>
        ) : (
          <p className="text-muted-foreground pt-1 text-sm">
            Aucune habitude prévue aujourd&apos;hui.
          </p>
        )}
      </header>

      <section className="glass rounded-3xl p-5 flex items-center gap-5">
        <div className="relative flex-none">
          <svg width="120" height="120" viewBox="0 0 100 100" className="-rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="hsl(var(--muted) / 0.5)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 42}
              strokeDashoffset={
                2 * Math.PI * 42 * (1 - dayRate / 100)
              }
              strokeLinecap="round"
              style={{
                transition:
                  "stroke-dashoffset 700ms cubic-bezier(0.2, 0.8, 0.2, 1)",
                filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.5))",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="display text-3xl tabular-nums">{dayRate}%</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Today
            </span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 size={16} className="text-primary" />
            <span className="tabular-nums">
              {today.completed} / {today.scheduled} complétées
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Flame
              size={16}
              className={streak > 0 ? "text-primary" : "text-muted-foreground"}
              fill={streak > 0 ? "currentColor" : "none"}
            />
            <span className="tabular-nums">
              {streak} jour{streak > 1 ? "s" : ""} de suite
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock size={16} className="text-muted-foreground" />
            <span className="tabular-nums">
              {upcoming.length > 0
                ? `${upcoming.length} en attente`
                : "Tout est fait"}
            </span>
          </div>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground px-1">
            À faire
          </h2>
          <div className="space-y-3 animate-fade-in">
            {upcoming.map((h) => (
              <HabitCard key={h.id} habit={h} />
            ))}
          </div>
        </section>
      )}

      {done.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground px-1 inline-flex items-center gap-1.5">
            <Sparkles size={14} className="text-primary" />
            Complétées · {done.length}
          </h2>
          <div className="space-y-3 animate-fade-in">
            {done.map((h) => (
              <HabitCard key={h.id} habit={h} />
            ))}
          </div>
        </section>
      )}

      {habits.length === 0 && <EmptyState />}

      <Link
        href="/habits/new"
        aria-label="Créer une habitude"
        className="fixed right-4 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center active:scale-95 transition-transform"
        style={{
          bottom: "calc(var(--safe-bottom) + 96px)",
          boxShadow: "0 12px 32px hsl(var(--primary) / 0.45)",
        }}
      >
        <Plus size={24} strokeWidth={2.5} />
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass rounded-3xl p-8 text-center space-y-3">
      <div className="text-5xl">🌱</div>
      <h2 className="font-semibold">Aucune habitude</h2>
      <p className="text-sm text-muted-foreground">
        Crée ta première habitude pour démarrer.
      </p>
      <Link
        href="/habits/new"
        className="inline-flex h-11 items-center px-5 rounded-xl bg-primary text-primary-foreground font-medium active:scale-95 transition-transform"
      >
        Créer une habitude
      </Link>
    </div>
  );
}

function greetingByHour(h: number): string {
  if (h < 5) return "Bonne nuit.";
  if (h < 12) return "Bonjour.";
  if (h < 18) return "Bon après-midi.";
  return "Bonsoir.";
}
