"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import {
  MEAL_SLOTS,
  SLOT_LABEL_FR,
  SLOT_LABEL_SHORT,
  type Meal,
  type MealPlanEntry,
  type MealSlot,
} from "@/lib/types/nutrition";
import {
  addDays,
  dayLabelFR,
  MONTH_FULL_FR,
  startOfDay,
  startOfWeek,
  toISODate,
} from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { OutInfo } from "@/lib/logic/calendar-sync";

export function WeeklyMealPlan({
  plan,
  setPlan,
  meals,
  outSlots,
}: {
  plan: MealPlanEntry[];
  setPlan: (
    next: MealPlanEntry[] | ((prev: MealPlanEntry[]) => MealPlanEntry[]),
  ) => void;
  meals: Meal[];
  outSlots: Map<string, OutInfo>;
}) {
  const today = toISODate(startOfDay(new Date()));
  const weekStart = startOfWeek(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [editing, setEditing] = useState<{ date: string; slot: MealSlot } | null>(
    null,
  );

  const planByKey = new Map(
    plan.map((p) => [`${p.date}:${p.slot}`, p] as const),
  );
  const mealById = new Map(meals.map((m) => [m.id, m]));

  function assign(date: string, slot: MealSlot, mealId: string | null) {
    setPlan((prev) => {
      const others = prev.filter((p) => !(p.date === date && p.slot === slot));
      return [
        ...others,
        { date, slot, mealId, status: "planned" as const },
      ].sort((a, b) =>
        a.date === b.date
          ? MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot)
          : a.date.localeCompare(b.date),
      );
    });
    setEditing(null);
  }

  return (
    <>
      <section className="glass rounded-3xl overflow-hidden">
        <div className="grid" style={{ gridTemplateColumns: "auto repeat(7, 1fr)" }}>
          <div />
          {days.map((d) => {
            const iso = toISODate(d);
            const isToday = iso === today;
            return (
              <div
                key={iso}
                className={cn(
                  "text-center py-2 border-b border-border",
                  isToday && "bg-primary/8",
                )}
              >
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground/70">
                  {dayLabelFR(d)}
                </p>
                <p
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    isToday && "text-primary",
                  )}
                >
                  {d.getDate()}
                </p>
              </div>
            );
          })}

          {MEAL_SLOTS.map((slot) => (
            <SlotRow
              key={slot}
              slot={slot}
              days={days}
              planByKey={planByKey}
              mealById={mealById}
              outSlots={outSlots}
              onPick={(date) => setEditing({ date, slot })}
            />
          ))}
        </div>
      </section>

      {editing && (
        <Picker
          editing={editing}
          meals={meals}
          onClose={() => setEditing(null)}
          onAssign={(mealId) => assign(editing.date, editing.slot, mealId)}
        />
      )}
    </>
  );
}

function SlotRow({
  slot,
  days,
  planByKey,
  mealById,
  outSlots,
  onPick,
}: {
  slot: MealSlot;
  days: Date[];
  planByKey: Map<string, MealPlanEntry>;
  mealById: Map<string, Meal>;
  outSlots: Map<string, OutInfo>;
  onPick: (date: string) => void;
}) {
  return (
    <>
      <div className="px-2 py-2 text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border flex items-center justify-end pr-3">
        {SLOT_LABEL_SHORT[slot]}
      </div>
      {days.map((d) => {
        const iso = toISODate(d);
        const key = `${iso}:${slot}`;
        const out = outSlots.get(key);
        const entry = planByKey.get(key);
        const meal = entry?.mealId ? mealById.get(entry.mealId) : null;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onPick(iso)}
            className={cn(
              "h-14 border-b border-border flex items-center justify-center text-xl active:bg-foreground/5 transition-colors relative",
              out && "bg-muted/40",
            )}
            title={
              out
                ? `${out.reason}${out.location ? ` · ${out.location}` : ""}`
                : meal
                  ? meal.name
                  : "Choisir un repas"
            }
          >
            {out ? (
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">
                Out
              </span>
            ) : meal ? (
              <span aria-hidden>{meal.emoji}</span>
            ) : (
              <Plus size={14} className="text-muted-foreground/40" />
            )}
          </button>
        );
      })}
    </>
  );
}

function Picker({
  editing,
  meals,
  onClose,
  onAssign,
}: {
  editing: { date: string; slot: MealSlot };
  meals: Meal[];
  onClose: () => void;
  onAssign: (mealId: string | null) => void;
}) {
  const sorted = [
    ...meals.filter((m) => m.slot === editing.slot),
    ...meals.filter((m) => m.slot !== editing.slot),
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="glass-strong rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[80vh] overflow-y-auto p-4 space-y-3 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: "calc(var(--safe-bottom) + 24px)" }}
      >
        <header className="flex items-center justify-between sticky top-0 -mx-4 -mt-4 px-4 pt-4 pb-2 glass-strong">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {formatHeader(editing.date)} · {SLOT_LABEL_FR[editing.slot]}
            </p>
            <h3 className="text-lg font-semibold">Choisir un repas</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="h-9 w-9 rounded-full glass inline-flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </header>

        <button
          type="button"
          onClick={() => onAssign(null)}
          className="w-full glass rounded-2xl p-3 text-left text-sm text-muted-foreground active:scale-[0.99] transition-transform"
        >
          Aucun (vider)
        </button>

        {sorted.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onAssign(m.id)}
            className="w-full glass rounded-2xl p-3 text-left active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex-none h-10 w-10 rounded-xl flex items-center justify-center text-xl"
                style={{
                  background: `linear-gradient(135deg, ${m.color}33 0%, ${m.color}11 100%)`,
                }}
              >
                <span aria-hidden>{m.emoji}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{m.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {m.macros.kcal} kcal · {m.macros.protein}P / {m.macros.carbs}C / {m.macros.fat}F
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function formatHeader(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("fr-FR", { weekday: "long" })} ${d.getDate()} ${MONTH_FULL_FR[d.getMonth()].slice(0, 3)}.`;
}
