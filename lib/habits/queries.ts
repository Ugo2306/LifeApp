import "server-only";

import { createClient } from "@/lib/supabase/server";
import { addDays, startOfDay, todayISO, toISODate } from "@/lib/utils";
import type { Habit, HabitLog, HabitWithTodayLog } from "@/lib/types";

export type DashboardData = {
  habits: Habit[];
  allLogs: HabitLog[];
  habitsToday: HabitWithTodayLog[];
};

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const today = todayISO();
  // 400 days covers the full current calendar year + previous month for trend deltas.
  const sinceISO = toISODate(addDays(startOfDay(new Date()), -400));

  const [habitsRes, logsRes] = await Promise.all([
    supabase
      .from("habits")
      .select("*")
      .eq("archived", false)
      .order("created_at", { ascending: true }),
    supabase
      .from("habit_logs")
      .select("*")
      .gte("date", sinceISO),
  ]);

  if (habitsRes.error) throw habitsRes.error;
  if (logsRes.error) throw logsRes.error;

  const habits = (habitsRes.data ?? []) as Habit[];
  const allLogs = (logsRes.data ?? []) as HabitLog[];

  const todayLogs = allLogs.filter((l) => l.date === today);
  const habitsToday: HabitWithTodayLog[] = habits.map((h) => {
    const log = todayLogs.find((l) => l.habit_id === h.id && l.completed);
    return {
      ...h,
      completed_today: !!log,
      log_id: log?.id ?? null,
    };
  });

  return { habits, allLogs, habitsToday };
}

export async function getHabit(id: string): Promise<Habit | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as Habit | null;
}

export async function getHabitLogs(
  habitId: string,
  sinceDays: number = 365,
): Promise<HabitLog[]> {
  const supabase = await createClient();
  const sinceISO = toISODate(addDays(startOfDay(new Date()), -sinceDays));

  const { data, error } = await supabase
    .from("habit_logs")
    .select("*")
    .eq("habit_id", habitId)
    .gte("date", sinceISO)
    .order("date", { ascending: true });

  if (error) throw error;
  return (data ?? []) as HabitLog[];
}
