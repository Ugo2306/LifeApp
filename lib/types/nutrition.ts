export type IngredientCategory =
  | "veg"
  | "protein"
  | "carb"
  | "dairy"
  | "fat"
  | "fruit"
  | "other";

export type Ingredient = {
  name: string;
  quantity: number;
  unit: "g" | "ml" | "pcs" | "tbsp";
  category: IngredientCategory;
};

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type Macros = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Meal = {
  id: string;
  name: string;
  emoji: string;
  slot: MealSlot;
  ingredients: Ingredient[];
  macros: Macros;
  tags: string[];
  color: string;
};

export type MealPlanStatus = "planned" | "out" | "skipped";

export type MealPlanEntry = {
  date: string;
  slot: MealSlot;
  mealId: string | null;
  status: MealPlanStatus;
  outReason?: string;
};

export type WeightEntry = {
  date: string;
  kg: number;
};

export const MEAL_SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"];

export const SLOT_LABEL_FR: Record<MealSlot, string> = {
  breakfast: "Petit-déj",
  lunch: "Déjeuner",
  dinner: "Dîner",
  snack: "Snack",
};

export const SLOT_LABEL_SHORT: Record<MealSlot, string> = {
  breakfast: "PD",
  lunch: "DEJ",
  dinner: "DIN",
  snack: "SN",
};

export const CATEGORY_LABEL_FR: Record<IngredientCategory, string> = {
  veg: "Légumes",
  protein: "Protéines",
  carb: "Féculents",
  dairy: "Produits laitiers",
  fat: "Matières grasses",
  fruit: "Fruits",
  other: "Autres",
};
