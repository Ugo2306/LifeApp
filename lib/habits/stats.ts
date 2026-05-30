import {
  addDays,
  dayLabelFR,
  endOfMonth,
  endOfYear,
  MONTH_LABELS_FR,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  toISODate,
} from "@/lib/utils";
import type { Habit, HabitLog } from "@/lib/types";

// ----- Indexing for fast lookups -----

export type LogIndex = Map<string, Set<string>>;

export function buildLogIndex(logs: HabitLog[]): LogIndex {
  const map: LogIndex = new Map();
  for (const l of logs) {
    if (!l.completed) continue;
    let set = map.get(l.date);
    if (!set) {
      set = new Set();
      map.set(l.date, set);
    }
    set.add(l.habit_id);
  }
  return map;
}

// ----- Schedule predicates -----

export function isScheduledOn(habit: Habit, date: Date): boolean {
  if (habit.frequency_type === "daily") return true;
  if (habit.frequency_type === "custom") {
    return habit.frequency_days.includes(date.getDay());
  }
  return true;
}

export function isActiveOn(habit: Habit, date: Date): boolean {
  const created = startOfDay(new Date(habit.created_at));
  if (date < created) return false;
  return isScheduledOn(habit, date);
}

// ----- Day-level metric -----

export type DayMetric = {
  scheduled: number;
  completed: number;
  ratio: number;
};

function dayMetricIdx(habits: Habit[], idx: LogIndex, date: Date): DayMetric {
  const iso = toISODate(date);
  const completedIds = idx.get(iso);
  let scheduled = 0;
  let completed = 0;

  for (const h of habits) {
    if (isActiveOn(h, date)) {
      scheduled++;
      if (completedIds?.has(h.id)) completed++;
    }
  }

  return {
    scheduled,
    completed,
    ratio: scheduled === 0 ? 0 : completed / scheduled,
  };
}

export function dayMetric(
  habits: Habit[],
  logs: HabitLog[],
  date: Date,
): DayMetric {
  return dayMetricIdx(habits, buildLogIndex(logs), date);
}

// ----- Range metric -----

export type RangeMetric = {
  scheduled: number;
  completed: number;
  rate: number;
};

function rangeMetricIdx(
  habits: Habit[],
  idx: LogIndex,
  start: Date,
  end: Date,
  capAtToday = true,
): RangeMetric {
  const today = startOfDay(new Date());
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);
  const last = new Date(end);
  last.setHours(0, 0, 0, 0);

  let scheduled = 0;
  let completed = 0;

  while (cursor <= last) {
    if (capAtToday && cursor > today) break;
    const m = dayMetricIdx(habits, idx, cursor);
    scheduled += m.scheduled;
    completed += m.completed;
    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    scheduled,
    completed,
    rate: scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100),
  };
}

// ----- Streaks -----

export function currentStreakOverall(
  habits: Habit[],
  logs: HabitLog[],
): number {
  const idx = buildLogIndex(logs);
  const cursor = startOfDay(new Date());

  if (dayMetricIdx(habits, idx, cursor).ratio < 1) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let i = 0; i < 3650; i++) {
    const m = dayMetricIdx(habits, idx, cursor);
    if (m.scheduled === 0) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (m.ratio === 1) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function bestStreakOverall(
  habits: Habit[],
  logs: HabitLog[],
): number {
  if (habits.length === 0) return 0;
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  let earliest = today;
  for (const h of habits) {
    const c = startOfDay(new Date(h.created_at));
    if (c < earliest) earliest = c;
  }

  const cursor = new Date(earliest);
  let best = 0;
  let run = 0;
  while (cursor <= today) {
    const m = dayMetricIdx(habits, idx, cursor);
    if (m.scheduled === 0) {
      // skip non-scheduled days without breaking streak
    } else if (m.ratio === 1) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return best;
}

// ----- Per-habit (single habit) -----

export function currentStreakForHabit(
  habit: Habit,
  logs: HabitLog[],
): number {
  const completed = new Set(
    logs.filter((l) => l.completed && l.habit_id === habit.id).map((l) => l.date),
  );
  let streak = 0;
  const cursor = startOfDay(new Date());

  if (!completed.has(toISODate(cursor)) && isScheduledOn(habit, cursor)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 3650; i++) {
    if (!isScheduledOn(habit, cursor)) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (completed.has(toISODate(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function bestStreakForHabit(
  habit: Habit,
  logs: HabitLog[],
): number {
  const completed = new Set(
    logs.filter((l) => l.completed && l.habit_id === habit.id).map((l) => l.date),
  );
  if (completed.size === 0) return 0;

  const sortedDates = Array.from(completed).sort();
  const first = new Date(sortedDates[0]);
  const last = startOfDay(new Date());
  let best = 0;
  let run = 0;
  const cursor = new Date(first);
  while (cursor <= last) {
    if (isScheduledOn(habit, cursor)) {
      if (completed.has(toISODate(cursor))) {
        run++;
        if (run > best) best = run;
      } else {
        run = 0;
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return best;
}

export function completionRateForHabit(
  habit: Habit,
  logs: HabitLog[],
  windowDays: number,
): number {
  const completed = new Set(
    logs.filter((l) => l.completed && l.habit_id === habit.id).map((l) => l.date),
  );
  let scheduled = 0;
  let done = 0;
  const cursor = startOfDay(new Date());

  for (let i = 0; i < windowDays; i++) {
    if (isActiveOn(habit, cursor)) {
      scheduled++;
      if (completed.has(toISODate(cursor))) done++;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  if (scheduled === 0) return 0;
  return Math.round((done / scheduled) * 100);
}

export type PerHabitStat = {
  habit: Habit;
  scheduled: number;
  completed: number;
  rate: number;
};

export function perHabitStatsInRange(
  habits: Habit[],
  logs: HabitLog[],
  start: Date,
  end: Date,
): PerHabitStat[] {
  const today = startOfDay(new Date());
  const completedByHabit = new Map<string, Set<string>>();
  for (const l of logs) {
    if (!l.completed) continue;
    let s = completedByHabit.get(l.habit_id);
    if (!s) {
      s = new Set();
      completedByHabit.set(l.habit_id, s);
    }
    s.add(l.date);
  }

  return habits
    .map((h) => {
      let scheduled = 0;
      let completed = 0;
      const cursor = new Date(start);
      cursor.setHours(0, 0, 0, 0);
      const last = new Date(end);
      last.setHours(0, 0, 0, 0);
      while (cursor <= last) {
        if (cursor > today) break;
        if (isActiveOn(h, cursor)) {
          scheduled++;
          if (completedByHabit.get(h.id)?.has(toISODate(cursor))) completed++;
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      return {
        habit: h,
        scheduled,
        completed,
        rate: scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100),
      };
    })
    .sort((a, b) => b.rate - a.rate);
}

// ----- Heatmap (single habit, retained for habit detail page) -----

export type HeatmapCell = {
  date: string;
  scheduled: boolean;
  completed: boolean;
};

export function heatmapData(
  habit: Habit,
  logs: HabitLog[],
  days: number = 119,
): HeatmapCell[] {
  const completed = new Set(
    logs.filter((l) => l.completed && l.habit_id === habit.id).map((l) => l.date),
  );
  const cells: HeatmapCell[] = [];
  const cursor = startOfDay(new Date());
  cursor.setDate(cursor.getDate() - (days - 1));

  for (let i = 0; i < days; i++) {
    const iso = toISODate(cursor);
    cells.push({
      date: iso,
      scheduled: isScheduledOn(habit, new Date(cursor)),
      completed: completed.has(iso),
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

// ----- Week view -----

export type WeekTimelineDay = {
  date: string;
  dayLabel: string;
  scheduled: number;
  completed: number;
  ratio: number;
  isToday: boolean;
  isFuture: boolean;
};

export function weekTimeline(
  habits: Habit[],
  logs: HabitLog[],
  reference: Date = new Date(),
): WeekTimelineDay[] {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(reference);
  const days: WeekTimelineDay[] = [];

  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i);
    const isFuture = d > today;
    const m = isFuture ? { scheduled: 0, completed: 0, ratio: 0 } : dayMetricIdx(habits, idx, d);
    days.push({
      date: toISODate(d),
      dayLabel: dayLabelFR(d),
      scheduled: m.scheduled,
      completed: m.completed,
      ratio: m.ratio,
      isToday: toISODate(d) === toISODate(today),
      isFuture,
    });
  }
  return days;
}

export type WeekMetric = {
  weekStart: string;
  label: string;
  scheduled: number;
  completed: number;
  rate: number;
  isCurrent: boolean;
};

export function weekMetric(
  habits: Habit[],
  logs: HabitLog[],
  weekStart: Date,
  options: { capAtToday?: boolean } = {},
): WeekMetric {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const currentWeekStart = startOfWeek(today);
  const isCurrent = +weekStart === +currentWeekStart;

  const m = rangeMetricIdx(
    habits,
    idx,
    weekStart,
    addDays(weekStart, 6),
    options.capAtToday ?? false,
  );

  const dd = String(weekStart.getDate()).padStart(2, "0");
  const mm = String(weekStart.getMonth() + 1).padStart(2, "0");

  return {
    weekStart: toISODate(weekStart),
    label: `${dd}/${mm}`,
    scheduled: m.scheduled,
    completed: m.completed,
    rate: m.rate,
    isCurrent,
  };
}

export function weeklyHistory(
  habits: Habit[],
  logs: HabitLog[],
  numWeeks: number = 8,
): WeekMetric[] {
  const today = startOfDay(new Date());
  const currentWeekStart = startOfWeek(today);
  const weeks: WeekMetric[] = [];
  for (let i = numWeeks - 1; i >= 0; i--) {
    const ws = addDays(currentWeekStart, -i * 7);
    weeks.push(weekMetric(habits, logs, ws, { capAtToday: i === 0 }));
  }
  return weeks;
}

export function consecutiveDayStreak(days: WeekTimelineDay[]): number {
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (d.isFuture) continue;
    if (d.scheduled === 0) continue;
    if (d.ratio === 1) streak++;
    else if (d.isToday && d.ratio < 1) continue;
    else break;
  }
  return streak;
}

// ----- Month view -----

export type MonthCalendarCell = {
  date: string | null;
  day: number | null;
  inMonth: boolean;
  scheduled: number;
  completed: number;
  ratio: number;
  isToday: boolean;
  isFuture: boolean;
};

export function monthCalendar(
  habits: Habit[],
  logs: HabitLog[],
  reference: Date = new Date(),
): MonthCalendarCell[] {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const first = startOfMonth(reference);
  const last = endOfMonth(reference);

  const firstDow = first.getDay();
  const padStart = firstDow === 0 ? 6 : firstDow - 1;
  const totalDays = last.getDate();
  const totalCells = Math.ceil((padStart + totalDays) / 7) * 7;

  const cells: MonthCalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - padStart + 1;
    if (dayNum < 1 || dayNum > totalDays) {
      cells.push({
        date: null,
        day: null,
        inMonth: false,
        scheduled: 0,
        completed: 0,
        ratio: 0,
        isToday: false,
        isFuture: false,
      });
      continue;
    }
    const d = new Date(first);
    d.setDate(dayNum);
    const isFuture = d > today;
    const m = isFuture ? { scheduled: 0, completed: 0, ratio: 0 } : dayMetricIdx(habits, idx, d);
    cells.push({
      date: toISODate(d),
      day: dayNum,
      inMonth: true,
      scheduled: m.scheduled,
      completed: m.completed,
      ratio: m.ratio,
      isToday: toISODate(d) === toISODate(today),
      isFuture,
    });
  }
  return cells;
}

export type MonthSummary = {
  rate: number;
  scheduled: number;
  completed: number;
  bestDay: { date: string; ratio: number; completed: number; scheduled: number } | null;
  hardestDay: { date: string; ratio: number; completed: number; scheduled: number } | null;
  daysActive: number;
  perfectDays: number;
};

export function monthSummary(
  habits: Habit[],
  logs: HabitLog[],
  reference: Date = new Date(),
): MonthSummary {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const first = startOfMonth(reference);
  const last = endOfMonth(reference);

  let scheduled = 0;
  let completed = 0;
  let best: MonthSummary["bestDay"] = null;
  let hardest: MonthSummary["hardestDay"] = null;
  let daysActive = 0;
  let perfectDays = 0;

  const cursor = new Date(first);
  while (cursor <= last) {
    if (cursor > today) break;
    const m = dayMetricIdx(habits, idx, cursor);
    if (m.scheduled > 0) {
      daysActive++;
      scheduled += m.scheduled;
      completed += m.completed;
      if (m.ratio === 1) perfectDays++;
      if (!best || m.ratio > best.ratio) {
        best = {
          date: toISODate(cursor),
          ratio: m.ratio,
          completed: m.completed,
          scheduled: m.scheduled,
        };
      }
      if (!hardest || m.ratio < hardest.ratio) {
        hardest = {
          date: toISODate(cursor),
          ratio: m.ratio,
          completed: m.completed,
          scheduled: m.scheduled,
        };
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    rate: scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100),
    scheduled,
    completed,
    bestDay: best,
    hardestDay: hardest,
    daysActive,
    perfectDays,
  };
}

// ----- Year view -----

export type YearHeatmapCell = {
  date: string;
  ratio: number;
  scheduled: number;
  isFuture: boolean;
};

export function yearHeatmap(
  habits: Habit[],
  logs: HabitLog[],
  reference: Date = new Date(),
): YearHeatmapCell[] {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const start = startOfYear(reference);
  const end = endOfYear(reference);

  const cells: YearHeatmapCell[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const isFuture = cursor > today;
    const m = isFuture ? { scheduled: 0, completed: 0, ratio: 0 } : dayMetricIdx(habits, idx, cursor);
    cells.push({
      date: toISODate(cursor),
      ratio: m.ratio,
      scheduled: m.scheduled,
      isFuture,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

export type MonthBar = {
  monthIndex: number;
  label: string;
  rate: number;
  scheduled: number;
  completed: number;
  isCurrent: boolean;
};

export function monthlyHistory(
  habits: Habit[],
  logs: HabitLog[],
  year: number,
): MonthBar[] {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const months: MonthBar[] = [];

  for (let mi = 0; mi < 12; mi++) {
    const first = new Date(year, mi, 1);
    const last = new Date(year, mi + 1, 0);
    const m = rangeMetricIdx(habits, idx, first, last, true);
    months.push({
      monthIndex: mi,
      label: MONTH_LABELS_FR[mi],
      rate: m.rate,
      scheduled: m.scheduled,
      completed: m.completed,
      isCurrent:
        today.getFullYear() === year && today.getMonth() === mi,
    });
  }

  return months;
}

export type YearSummary = {
  rate: number;
  scheduled: number;
  completed: number;
  perfectDays: number;
  daysActive: number;
  bestMonth: MonthBar | null;
  longestStreak: number;
};

export function yearSummary(
  habits: Habit[],
  logs: HabitLog[],
  reference: Date = new Date(),
): YearSummary {
  const idx = buildLogIndex(logs);
  const today = startOfDay(new Date());
  const start = startOfYear(reference);
  const end = endOfYear(reference);

  let scheduled = 0;
  let completed = 0;
  let perfectDays = 0;
  let daysActive = 0;

  const cursor = new Date(start);
  while (cursor <= end) {
    if (cursor > today) break;
    const m = dayMetricIdx(habits, idx, cursor);
    if (m.scheduled > 0) {
      scheduled += m.scheduled;
      completed += m.completed;
      daysActive++;
      if (m.ratio === 1) perfectDays++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const months = monthlyHistory(habits, logs, reference.getFullYear());
  const bestMonth = months.reduce<MonthBar | null>(
    (acc, m) => (m.scheduled > 0 && (!acc || m.rate > acc.rate) ? m : acc),
    null,
  );

  return {
    rate: scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100),
    scheduled,
    completed,
    perfectDays,
    daysActive,
    bestMonth,
    longestStreak: bestStreakOverall(habits, logs),
  };
}
