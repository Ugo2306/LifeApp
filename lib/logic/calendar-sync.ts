import type { CalendarEvent } from "@/lib/types/calendar";
import type { MealSlot } from "@/lib/types/nutrition";
import { addDays, startOfDay, toISODate } from "@/lib/utils";

export type OutInfo = {
  reason: string;
  eventId: string;
  location: string;
};

const SLOT_HOUR_RANGES: Record<MealSlot, [number, number]> = {
  breakfast: [6, 10],
  lunch: [12, 15],
  dinner: [18, 23],
  snack: [15, 18],
};

export function deriveOutSlots(
  events: CalendarEvent[],
): Map<string, OutInfo> {
  const out = new Map<string, OutInfo>();

  for (const event of events) {
    const start = new Date(event.start);
    const end = new Date(event.end);

    if (event.type === "travel") {
      const startDay = startOfDay(start);
      const endDay = startOfDay(end);
      const cursor = new Date(startDay);
      while (cursor <= endDay) {
        const date = toISODate(cursor);
        for (const slot of ["breakfast", "lunch", "dinner", "snack"] as MealSlot[]) {
          out.set(`${date}:${slot}`, {
            reason: event.title,
            eventId: event.id,
            location: event.location,
          });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      continue;
    }

    if (event.type === "meal-out" || event.type === "birthday") {
      const date = toISODate(start);
      const hour = start.getHours();
      const slot = pickSlotForHour(hour);
      if (!slot) continue;
      const key = `${date}:${slot}`;
      if (!out.has(key)) {
        out.set(key, {
          reason: event.title,
          eventId: event.id,
          location: event.location,
        });
      }
    }
  }

  return out;
}

function pickSlotForHour(hour: number): MealSlot | null {
  for (const [slot, [from, to]] of Object.entries(SLOT_HOUR_RANGES) as [
    MealSlot,
    [number, number],
  ][]) {
    if (hour >= from && hour < to) return slot;
  }
  return null;
}

export function findUpcomingTargetEvent(
  events: CalendarEvent[],
  withinDays: number = 60,
): CalendarEvent | null {
  const today = startOfDay(new Date());
  const horizon = addDays(today, withinDays);
  const candidates = events.filter((e) => {
    if (e.type !== "race") return false;
    const start = new Date(e.start);
    return start >= today && start <= horizon;
  });
  candidates.sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
  return candidates[0] ?? null;
}

export function eventsOnDate(
  events: CalendarEvent[],
  isoDate: string,
): CalendarEvent[] {
  return events.filter((e) => {
    const start = new Date(e.start);
    const end = new Date(e.end);
    const startDay = toISODate(start);
    const endDay = toISODate(end);
    return startDay <= isoDate && isoDate <= endDay;
  });
}
