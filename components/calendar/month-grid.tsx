"use client";

import { cn } from "@/lib/utils";
import { startOfMonth, startOfDay, toISODate } from "@/lib/utils";
import {
  EVENT_TYPE_COLOR,
  type CalendarEvent,
} from "@/lib/types/calendar";

const HEADER = ["L", "M", "M", "J", "V", "S", "D"];

export function MonthGrid({
  reference,
  events,
  selected,
  onSelect,
}: {
  reference: Date;
  events: CalendarEvent[];
  selected: string;
  onSelect: (iso: string) => void;
}) {
  const today = toISODate(startOfDay(new Date()));
  const first = startOfMonth(reference);
  const padStart = first.getDay() === 0 ? 6 : first.getDay() - 1;
  const lastDay = new Date(first);
  lastDay.setMonth(lastDay.getMonth() + 1);
  lastDay.setDate(0);
  const daysInMonth = lastDay.getDate();
  const totalCells = Math.ceil((padStart + daysInMonth) / 7) * 7;

  const eventsByDay = bucketEventsByDay(events);

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - padStart + 1;
    if (dayNum < 1 || dayNum > daysInMonth) {
      cells.push(<div key={i} />);
      continue;
    }
    const d = new Date(first);
    d.setDate(dayNum);
    const iso = toISODate(d);
    const dayEvents = eventsByDay.get(iso) ?? [];
    const isSelected = iso === selected;
    const isToday = iso === today;

    cells.push(
      <button
        key={i}
        type="button"
        onClick={() => onSelect(iso)}
        className={cn(
          "aspect-square relative rounded-xl text-[13px] tabular-nums flex flex-col items-center justify-center gap-1 transition-all active:scale-95",
          isSelected
            ? "bg-foreground text-background"
            : "hover:bg-foreground/5",
          isToday && !isSelected && "ring-1 ring-primary/60",
        )}
      >
        <span
          className={cn(
            "font-medium",
            !isSelected && isToday && "text-primary",
          )}
        >
          {dayNum}
        </span>
        {dayEvents.length > 0 && (
          <div className="flex gap-0.5 absolute bottom-1.5">
            {dayEvents.slice(0, 3).map((e) => (
              <span
                key={e.id}
                className="h-1 w-1 rounded-full"
                style={{ backgroundColor: EVENT_TYPE_COLOR[e.type] }}
              />
            ))}
          </div>
        )}
      </button>,
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1.5">
        {HEADER.map((d, i) => (
          <div
            key={i}
            className="text-[10px] uppercase tracking-wide text-muted-foreground/70 text-center pb-1"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">{cells}</div>
    </div>
  );
}

function bucketEventsByDay(events: CalendarEvent[]) {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const start = startOfDay(new Date(e.start));
    const end = startOfDay(new Date(e.end));
    const cursor = new Date(start);
    while (cursor <= end) {
      const iso = toISODate(cursor);
      if (!map.has(iso)) map.set(iso, []);
      map.get(iso)!.push(e);
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return map;
}
