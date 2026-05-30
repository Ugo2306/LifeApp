import { MOCK_WORKOUTS } from "@/lib/mocks/workouts";
import type { Workout } from "@/lib/types/workout";

export function getWorkouts(): Workout[] {
  return MOCK_WORKOUTS;
}

export function getWorkoutById(id: string): Workout | null {
  return MOCK_WORKOUTS.find((w) => w.id === id) ?? null;
}
