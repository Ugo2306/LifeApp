"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import {
  CATEGORY_COLOR,
  CATEGORY_LABEL_FR,
  type Workout,
  type WorkoutPlanEntry,
} from "@/lib/types/workout";
import { addDays, MONTH_FULL_FR, startOfDay, startOfWeek, toISODate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function WeeklyPlan({
  plan,
  setPlan,
  library,
}: {
  plan: WorkoutPlanEntry[];
  setPlan: (next: WorkoutPlanEntry[] | ((prev: WorkoutPlanEntry[]) => WorkoutPlanEntry[])) => void;
  library: Workout[];
}) {
  const today = toISODate(startOfDay(new Date()));
  const weekStart = startOfWeek(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [editingDate, setEditingDate] = useState<string | null>(null);

  const byDate = new Map(plan.map((p) => [p.date, p]));
  const byId = new Map(library.map((w) => [w.id, w]));

  function assign(date: string, workoutId: string | null) {
    setPlan((prev) => {
      const others = prev.filter((p) => p.date !== date);
      return [...others, { date, workoutId }].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
    });
    setEditingDate(null);
  }

  return (
    <>
      <section className="space-y-3">
        {days.map((d) => {
          const iso = toISODate(d);
          const entry = byDate.get(iso);
          const workout = entry?.workoutId ? byId.get(entry.workoutId) : null;
          const isToday = iso === today;
          const color = workout ? CATEGORY_COLOR[workout.category] : null;

          return (
            <button
              key={iso}
              type="button"
              onClick={() => setEditingDate(iso)}
              className={cn(
                "w-full text-left glass rounded-3xl p-4 active:scale-[0.99] transition-all",
                isToday && "ring-2 ring-primary",
              )}
            >
              <div className="flex items-center gap-4">
                <div className="flex-none w-12 text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    {d.toLocaleDateString("fr-FR", { weekday: "short" })}
                  </p>
                  <p className="text-xl font-semibold tabular-nums">
                    {d.getDate()}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  {workout ? (
                    <>
                      <p className="font-medium truncate inline-flex items-center gap-2">
                        <span aria-hidden>{workout.emoji}</span>
                        {workout.name}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span
                          className="px-1.5 py-0.5 rounded-md tabular-nums"
                          style={{
                            backgroundColor: `${color}28`,
                            color: color ?? undefined,
                          }}
                        >
                          {CATEGORY_LABEL_FR[workout.category]}
                        </span>
                        {workout.durationMin > 0 && (
                          <span>{workout.durationMin} min</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
                      <Plus size={14} />
                      Ajouter un workout
                    </p>
                  )}
                </div>
                {workout && (
                  <span
                    aria-hidden
                    className="flex-none h-2 w-2 rounded-full"
                    style={{ backgroundColor: color ?? undefined }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </section>

      {editingDate && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setEditingDate(null)}
        >
          <div
            className="glass-strong rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[80vh] overflow-y-auto p-4 space-y-3 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ paddingBottom: "calc(var(--safe-bottom) + 24px)" }}
          >
            <header className="flex items-center justify-between sticky top-0 -mx-4 -mt-4 px-4 pt-4 pb-2 glass-strong">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {formatPickerHeader(editingDate)}
                </p>
                <h3 className="text-lg font-semibold">Choisir un workout</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingDate(null)}
                aria-label="Fermer"
                className="h-9 w-9 rounded-full glass inline-flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </header>

            <button
              type="button"
              onClick={() => assign(editingDate, null)}
              className="w-full glass rounded-2xl p-3 text-left text-sm text-muted-foreground active:scale-[0.99] transition-transform"
            >
              Aucun (vider)
            </button>

            {library.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => assign(editingDate, w.id)}
                className="w-full glass rounded-2xl p-3 text-left active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex-none h-10 w-10 rounded-xl flex items-center justify-center text-xl"
                    style={{
                      background: `linear-gradient(135deg, ${CATEGORY_COLOR[w.category]}33 0%, ${CATEGORY_COLOR[w.category]}11 100%)`,
                    }}
                  >
                    <span aria-hidden>{w.emoji}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{w.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {CATEGORY_LABEL_FR[w.category]}
                      {w.durationMin > 0 && ` · ${w.durationMin} min`}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function formatPickerHeader(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("fr-FR", { weekday: "long" })} ${d.getDate()} ${MONTH_FULL_FR[d.getMonth()].slice(0, 3)}.`;
}
