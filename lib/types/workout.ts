export type WorkoutCategory =
  | "cardio"
  | "strength"
  | "core"
  | "mobility"
  | "endurance"
  | "rest";

export type Workout = {
  id: string;
  name: string;
  category: WorkoutCategory;
  durationMin: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  description: string;
  emoji: string;
};

export type WorkoutPlanEntry = {
  date: string;
  workoutId: string | null;
  targetEventId?: string;
};

export const CATEGORY_LABEL_FR: Record<WorkoutCategory, string> = {
  cardio: "Cardio",
  strength: "Force",
  core: "Core",
  mobility: "Mobilité",
  endurance: "Endurance",
  rest: "Repos",
};

export const CATEGORY_COLOR: Record<WorkoutCategory, string> = {
  cardio: "#ef4444",
  strength: "#3b82f6",
  core: "#a855f7",
  mobility: "#10b981",
  endurance: "#f59e0b",
  rest: "#6b7280",
};

export const LOAD_BY_CATEGORY: Record<WorkoutCategory, number> = {
  cardio: 3,
  endurance: 3,
  strength: 2,
  core: 2,
  mobility: 1,
  rest: 0,
};
