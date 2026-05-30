import type {
  Ingredient,
  IngredientCategory,
  Meal,
  MealPlanEntry,
} from "@/lib/types/nutrition";

export type ShoppingItem = {
  name: string;
  quantity: number;
  unit: Ingredient["unit"];
  category: IngredientCategory;
};

export type ShoppingList = Record<IngredientCategory, ShoppingItem[]>;

export function buildShoppingList(
  plan: MealPlanEntry[],
  meals: Meal[],
  outKeys: Set<string>,
): ShoppingList {
  const byId = new Map(meals.map((m) => [m.id, m]));
  const accumulator = new Map<string, ShoppingItem>();

  for (const entry of plan) {
    if (entry.status !== "planned") continue;
    if (!entry.mealId) continue;
    if (outKeys.has(`${entry.date}:${entry.slot}`)) continue;
    const meal = byId.get(entry.mealId);
    if (!meal) continue;
    for (const ing of meal.ingredients) {
      const key = `${ing.name}|${ing.unit}|${ing.category}`;
      const existing = accumulator.get(key);
      if (existing) {
        existing.quantity += ing.quantity;
      } else {
        accumulator.set(key, { ...ing });
      }
    }
  }

  const grouped: ShoppingList = {
    veg: [],
    fruit: [],
    protein: [],
    carb: [],
    dairy: [],
    fat: [],
    other: [],
  };

  for (const item of accumulator.values()) {
    grouped[item.category].push(item);
  }

  for (const cat of Object.keys(grouped) as IngredientCategory[]) {
    grouped[cat].sort((a, b) => a.name.localeCompare(b.name));
  }

  return grouped;
}
