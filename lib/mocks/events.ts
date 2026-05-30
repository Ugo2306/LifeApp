import type { CalendarEvent } from "@/lib/types/calendar";
import { addDays, startOfDay, toISODate } from "@/lib/utils";

const today = startOfDay(new Date());

function iso(d: Date, hour: number, minute = 0): string {
  const x = new Date(d);
  x.setHours(hour, minute, 0, 0);
  return x.toISOString();
}

function dayOnly(d: Date): string {
  return `${toISODate(d)}T00:00:00.000Z`;
}

export const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: "e-birthday",
    title: "Anniversaire de Léa",
    start: iso(addDays(today, 5), 19, 30),
    end: iso(addDays(today, 5), 23, 0),
    location: "Madrid",
    type: "birthday",
    notes: "Resto japonais réservé",
  },
  {
    id: "e-trip",
    title: "Week-end Paris",
    start: dayOnly(addDays(today, 12)),
    end: dayOnly(addDays(today, 14)),
    location: "Paris",
    type: "travel",
    notes: "Train vendredi soir, retour dimanche",
  },
  {
    id: "e-dinner",
    title: "Dîner avec Marc",
    start: iso(addDays(today, 2), 20, 30),
    end: iso(addDays(today, 2), 23, 0),
    location: "Madrid",
    type: "meal-out",
  },
  {
    id: "e-race",
    title: "Course 10 km",
    start: iso(addDays(today, 36), 9, 0),
    end: iso(addDays(today, 36), 11, 0),
    location: "Madrid",
    type: "race",
    notes: "Objectif sub-50",
  },
  {
    id: "e-other",
    title: "Réunion équipe",
    start: iso(addDays(today, 1), 14, 0),
    end: iso(addDays(today, 1), 15, 30),
    location: "Madrid",
    type: "other",
  },
];
