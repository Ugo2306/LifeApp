export type FrequencyType = "daily" | "weekly" | "custom";

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  color: string;
  frequency_type: FrequencyType;
  frequency_days: number[];
  target_per_week: number;
  reminder_time: string | null;
  archived: boolean;
  created_at: string;
};

export type HabitLog = {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
  completed: boolean;
  created_at: string;
};

export type HabitWithTodayLog = Habit & {
  completed_today: boolean;
  log_id: string | null;
};
