import { LOAD_BY_CATEGORY, type Workout, type WorkoutPlanEntry } from "@/lib/types/workout";

export const LOAD_THRESHOLD_HIGH = 14;
export const LOAD_THRESHOLD_LOW = 6;
export const LOAD_MAX = 21;

export function weekLoadScore(
  plan: WorkoutPlanEntry[],
  library: Workout[],
  weekDates: string[],
): number {
  const byId = new Map(library.map((w) => [w.id, w]));
  let score = 0;
  for (const entry of plan) {
    if (!weekDates.includes(entry.date)) continue;
    if (!entry.workoutId) continue;
    const w = byId.get(entry.workoutId);
    if (!w) continue;
    score += LOAD_BY_CATEGORY[w.category];
  }
  return score;
}

export type LoadBucket = "low" | "normal" | "high";

export function loadBucket(score: number): LoadBucket {
  if (score >= LOAD_THRESHOLD_HIGH) return "high";
  if (score <= LOAD_THRESHOLD_LOW) return "low";
  return "normal";
}
