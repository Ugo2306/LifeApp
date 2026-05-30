"use client";

import Link from "next/link";
import { Trophy } from "lucide-react";
import { ModuleHeader } from "@/components/module-header";
import { SubTabs } from "@/components/sub-tabs";
import { WorkoutCard } from "@/components/workout/workout-card";
import { WeeklyPlan } from "@/components/workout/weekly-plan";
import { LoadGauge } from "@/components/workout/load-gauge";
import { usePersistentState } from "@/hooks/use-persistent-state";
import {
  SEED_EVENTS,
  SEED_WORKOUT_PLAN,
  STORAGE_KEYS,
} from "@/lib/data/seed";
import { getWorkouts } from "@/lib/data/workouts";
import { findUpcomingTargetEvent } from "@/lib/logic/calendar-sync";
import { weekLoadScore } from "@/lib/logic/workout-load";
import {
  addDays,
  MONTH_FULL_FR,
  startOfWeek,
  toISODate,
} from "@/lib/utils";
import type { CalendarEvent } from "@/lib/types/calendar";
import type { WorkoutPlanEntry } from "@/lib/types/workout";

type View = "plan" | "library";

export function WorkoutShell({ view }: { view: View }) {
  const library = getWorkouts();
  const [plan, setPlan] = usePersistentState<WorkoutPlanEntry[]>(
    STORAGE_KEYS.workoutPlan,
    SEED_WORKOUT_PLAN,
  );
  const [events] = usePersistentState<CalendarEvent[]>(
    STORAGE_KEYS.events,
    SEED_EVENTS,
  );

  const target = findUpcomingTargetEvent(events, 60);
  const weekStart = startOfWeek(new Date());
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    toISODate(addDays(weekStart, i)),
  );
  const score = weekLoadScore(plan, library, weekDates);

  const tabs = [
    { value: "plan", label: "Plan", href: "/workout" },
    { value: "library", label: "Bibliothèque", href: "/workout/library" },
  ];

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader
        eyebrow={`Semaine du ${weekStart.getDate()} ${MONTH_FULL_FR[weekStart.getMonth()].slice(0, 3)}.`}
        title="Workout."
      />

      <SubTabs tabs={tabs} active={view} />

      {view === "plan" ? (
        <>
          {target && <TargetEventBanner event={target} />}
          <LoadGauge score={score} />
          <WeeklyPlan plan={plan} setPlan={setPlan} library={library} />
        </>
      ) : (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground px-1">
            {library.length} workouts
          </h2>
          <div className="space-y-3">
            {library.map((w) => (
              <WorkoutCard key={w.id} workout={w} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function TargetEventBanner({ event }: { event: CalendarEvent }) {
  const start = new Date(event.start);
  const today = new Date();
  const days = Math.max(
    0,
    Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
  );
  return (
    <Link
      href={`/calendar/event/${event.id}`}
      className="block glass rounded-3xl p-4 active:scale-[0.99] transition-transform"
      style={{
        background:
          "linear-gradient(135deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.04) 100%)",
        borderColor: "hsl(var(--primary) / 0.4)",
      }}
    >
      <div className="flex items-center gap-3">
        <div className="flex-none h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center">
          <Trophy size={22} className="text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-[11px] uppercase tracking-wider text-primary font-medium">
            Plan adapté
          </p>
          <p className="font-medium">{event.title}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            Dans {days} jour{days > 1 ? "s" : ""} ·{" "}
            {start.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
      </div>
    </Link>
  );
}
