import { MOCK_EVENTS } from "@/lib/mocks/events";
import { MOCK_GRAMMAR, MOCK_VOCAB } from "@/lib/mocks/languages";
import {
  MOCK_MEAL_PLAN,
  MOCK_WEIGHT,
  MOCK_WORKOUT_PLAN,
} from "@/lib/mocks/plans";
import { MOCK_REFERENCES } from "@/lib/mocks/references";
import {
  MOCK_ACCOUNTS,
  MOCK_GOALS,
  MOCK_WEALTH_HISTORY,
} from "@/lib/mocks/wealth";
import type { CalendarEvent } from "@/lib/types/calendar";
import type {
  GrammarEntry,
  VocabEntry,
} from "@/lib/types/languages";
import type { MealPlanEntry, WeightEntry } from "@/lib/types/nutrition";
import type { Reference } from "@/lib/types/references";
import type {
  Account,
  WealthGoal,
  WealthSnapshot,
} from "@/lib/types/wealth";
import type { WorkoutPlanEntry } from "@/lib/types/workout";

export const SEED_EVENTS: CalendarEvent[] = MOCK_EVENTS;
export const SEED_MEAL_PLAN: MealPlanEntry[] = MOCK_MEAL_PLAN;
export const SEED_WORKOUT_PLAN: WorkoutPlanEntry[] = MOCK_WORKOUT_PLAN;
export const SEED_WEIGHT: WeightEntry[] = MOCK_WEIGHT;
export const SEED_ACCOUNTS: Account[] = MOCK_ACCOUNTS;
export const SEED_WEALTH_HISTORY: WealthSnapshot[] = MOCK_WEALTH_HISTORY;
export const SEED_GOALS: WealthGoal[] = MOCK_GOALS;
export const SEED_VOCAB: VocabEntry[] = MOCK_VOCAB;
export const SEED_GRAMMAR: GrammarEntry[] = MOCK_GRAMMAR;
export const SEED_REFERENCES: Reference[] = MOCK_REFERENCES;

export const STORAGE_KEYS = {
  events: "lifeapp.calendar-events",
  mealPlan: "lifeapp.meal-plan",
  workoutPlan: "lifeapp.workout-plan",
  weight: "lifeapp.weight-entries",
  shoppingChecked: "lifeapp.shopping-checked",
  accounts: "lifeapp.accounts",
  goals: "lifeapp.wealth-goals",
  vocab: "lifeapp.vocab",
  grammar: "lifeapp.grammar",
  references: "lifeapp.references",
} as const;
