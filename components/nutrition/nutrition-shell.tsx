"use client";

import { ModuleHeader } from "@/components/module-header";
import { SubTabs } from "@/components/sub-tabs";
import { CarbBanner } from "@/components/nutrition/carb-banner";
import { MacroSummary } from "@/components/nutrition/macro-summary";
import { MealCard } from "@/components/nutrition/meal-card";
import { ShoppingListView } from "@/components/nutrition/shopping-list-view";
import { WeeklyMealPlan } from "@/components/nutrition/weekly-meal-plan";
import { WeightTracker } from "@/components/nutrition/weight-tracker";
import { usePersistentState } from "@/hooks/use-persistent-state";
import {
  SEED_EVENTS,
  SEED_MEAL_PLAN,
  SEED_WORKOUT_PLAN,
  STORAGE_KEYS,
} from "@/lib/data/seed";
import { getMeals } from "@/lib/data/meals";
import { getWorkouts } from "@/lib/data/workouts";
import { deriveOutSlots } from "@/lib/logic/calendar-sync";
import { carbRecommendation } from "@/lib/logic/nutrition-adapt";
import { buildShoppingList } from "@/lib/logic/shopping-list";
import { loadBucket, weekLoadScore } from "@/lib/logic/workout-load";
import {
  addDays,
  MONTH_FULL_FR,
  startOfWeek,
  toISODate,
} from "@/lib/utils";
import type { CalendarEvent } from "@/lib/types/calendar";
import type {
  Macros,
  MealPlanEntry,
  MealSlot,
} from "@/lib/types/nutrition";
import type { WorkoutPlanEntry } from "@/lib/types/workout";
import { MEAL_SLOTS } from "@/lib/types/nutrition";

type View = "plan" | "library" | "shopping" | "weight";

export function NutritionShell({ view }: { view: View }) {
  const meals = getMeals();
  const workouts = getWorkouts();

  const [plan, setPlan] = usePersistentState<MealPlanEntry[]>(
    STORAGE_KEYS.mealPlan,
    SEED_MEAL_PLAN,
  );
  const [events] = usePersistentState<CalendarEvent[]>(
    STORAGE_KEYS.events,
    SEED_EVENTS,
  );
  const [workoutPlan] = usePersistentState<WorkoutPlanEntry[]>(
    STORAGE_KEYS.workoutPlan,
    SEED_WORKOUT_PLAN,
  );

  const outSlots = deriveOutSlots(events);

  const weekStart = startOfWeek(new Date());
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    toISODate(addDays(weekStart, i)),
  );

  const score = weekLoadScore(workoutPlan, workouts, weekDates);
  const reco = carbRecommendation(loadBucket(score));

  const mealById = new Map(meals.map((m) => [m.id, m]));
  const weekMacros: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const entry of plan) {
    if (!weekDates.includes(entry.date)) continue;
    if (entry.status !== "planned" || !entry.mealId) continue;
    if (outSlots.has(`${entry.date}:${entry.slot}`)) continue;
    const m = mealById.get(entry.mealId);
    if (!m) continue;
    weekMacros.kcal += m.macros.kcal;
    weekMacros.protein += m.macros.protein;
    weekMacros.carbs += m.macros.carbs;
    weekMacros.fat += m.macros.fat;
  }

  const shoppingList = buildShoppingList(
    plan.filter((p) => weekDates.includes(p.date)),
    meals,
    new Set(outSlots.keys()),
  );

  const mealsBySlot: Record<MealSlot, typeof meals> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };
  for (const m of meals) mealsBySlot[m.slot].push(m);

  const tabs = [
    { value: "plan", label: "Plan", href: "/nutrition" },
    { value: "library", label: "Repas", href: "/nutrition/library" },
    { value: "shopping", label: "Courses", href: "/nutrition/shopping-list" },
    { value: "weight", label: "Poids", href: "/nutrition/weight" },
  ];

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader
        eyebrow={`Semaine du ${weekStart.getDate()} ${MONTH_FULL_FR[weekStart.getMonth()].slice(0, 3)}.`}
        title="Nutrition."
      />

      <SubTabs tabs={tabs} active={view} />

      {view === "plan" && (
        <>
          <CarbBanner reco={reco} />
          <MacroSummary
            macros={weekMacros}
            label="Total semaine"
          />
          <WeeklyMealPlan
            plan={plan}
            setPlan={setPlan}
            meals={meals}
            outSlots={outSlots}
          />
        </>
      )}

      {view === "library" && (
        <div className="space-y-6">
          {MEAL_SLOTS.map((slot) => (
            <section key={slot} className="space-y-3">
              <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1">
                {slot === "breakfast"
                  ? "Petit-déjeuner"
                  : slot === "lunch"
                    ? "Déjeuner"
                    : slot === "dinner"
                      ? "Dîner"
                      : "Snacks"}
                {" · "}
                {mealsBySlot[slot].length}
              </h2>
              <div className="space-y-3">
                {mealsBySlot[slot].map((m) => (
                  <MealCard key={m.id} meal={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {view === "shopping" && <ShoppingListView list={shoppingList} />}

      {view === "weight" && <WeightTracker />}
    </main>
  );
}
