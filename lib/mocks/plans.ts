import type { MealPlanEntry, WeightEntry } from "@/lib/types/nutrition";
import type { WorkoutPlanEntry } from "@/lib/types/workout";
import { addDays, startOfDay, startOfWeek, toISODate } from "@/lib/utils";

const today = startOfDay(new Date());
const weekStart = startOfWeek(today);

export const MOCK_MEAL_PLAN: MealPlanEntry[] = (() => {
  const entries: MealPlanEntry[] = [];
  const slotMeals: Record<string, string[]> = {
    breakfast: ["m-oats", "m-omelette", "m-yogurt"],
    lunch: ["m-chickenrice", "m-saladbowl", "m-pasta", "m-wrap"],
    dinner: ["m-salmon", "m-veggiestew", "m-sushi"],
    snack: ["m-fruit", "m-shake", "m-darkchoc"],
  };

  for (let d = 0; d < 14; d++) {
    const date = toISODate(addDays(weekStart, d));
    for (const slot of ["breakfast", "lunch", "dinner", "snack"] as const) {
      const pool = slotMeals[slot];
      const mealId = pool[(d + slot.length) % pool.length];
      entries.push({ date, slot, mealId, status: "planned" });
    }
  }
  return entries;
})();

export const MOCK_WORKOUT_PLAN: WorkoutPlanEntry[] = (() => {
  const order = [
    "w-strength-up",
    "w-cardio",
    "w-rest",
    "w-strength-low",
    "w-core",
    "w-endurance",
    "w-mobility",
  ];
  const entries: WorkoutPlanEntry[] = [];
  for (let d = 0; d < 14; d++) {
    const date = toISODate(addDays(weekStart, d));
    entries.push({ date, workoutId: order[d % 7] });
  }
  return entries;
})();

export const MOCK_WEIGHT: WeightEntry[] = (() => {
  const entries: WeightEntry[] = [];
  for (let w = 0; w < 12; w++) {
    const d = addDays(today, -w * 7);
    const drift = (Math.sin(w / 2) * 0.6) + (w * 0.05);
    entries.push({
      date: toISODate(d),
      kg: Math.round((76 - drift) * 10) / 10,
    });
  }
  return entries.reverse();
})();
