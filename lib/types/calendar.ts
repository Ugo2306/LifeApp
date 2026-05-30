export type CalendarEventType =
  | "meal-out"
  | "birthday"
  | "travel"
  | "race"
  | "other";

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  location: string;
  type: CalendarEventType;
  notes?: string;
};

export const HOME_LOCATION = "Madrid";

export const EVENT_TYPE_LABEL_FR: Record<CalendarEventType, string> = {
  "meal-out": "Repas dehors",
  birthday: "Anniversaire",
  travel: "Voyage",
  race: "Course",
  other: "Autre",
};

export const EVENT_TYPE_EMOJI: Record<CalendarEventType, string> = {
  "meal-out": "🍽️",
  birthday: "🎂",
  travel: "✈️",
  race: "🏃",
  other: "📌",
};

export const EVENT_TYPE_COLOR: Record<CalendarEventType, string> = {
  "meal-out": "#f59e0b",
  birthday: "#ec4899",
  travel: "#3b82f6",
  race: "#10b981",
  other: "#94a3b8",
};

export function isAway(event: { location: string }): boolean {
  return event.location.trim().toLowerCase() !== HOME_LOCATION.toLowerCase();
}
