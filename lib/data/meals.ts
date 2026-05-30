import { MOCK_MEALS } from "@/lib/mocks/meals";
import type { Meal } from "@/lib/types/nutrition";

export function getMeals(): Meal[] {
  return MOCK_MEALS;
}

export function getMealById(id: string): Meal | null {
  return MOCK_MEALS.find((m) => m.id === id) ?? null;
}
