import Link from "next/link";
import { ChevronRight, MapPin, Plane } from "lucide-react";
import {
  EVENT_TYPE_COLOR,
  EVENT_TYPE_EMOJI,
  EVENT_TYPE_LABEL_FR,
  isAway,
  type CalendarEvent,
} from "@/lib/types/calendar";

export function EventRow({ event }: { event: CalendarEvent }) {
  const start = new Date(event.start);
  const allDay = start.getHours() === 0 && start.getMinutes() === 0;
  const time = allDay
    ? "Toute la journée"
    : start.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
  const away = isAway(event);

  return (
    <Link
      href={`/calendar/event/${event.id}`}
      className="flex items-center gap-3 p-4 active:bg-foreground/5 transition-colors"
    >
      <div
        className="flex-none h-10 w-10 rounded-2xl flex items-center justify-center text-xl"
        style={{
          background: `linear-gradient(135deg, ${EVENT_TYPE_COLOR[event.type]}33, ${EVENT_TYPE_COLOR[event.type]}11)`,
        }}
      >
        <span aria-hidden>{EVENT_TYPE_EMOJI[event.type]}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{event.title}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{time}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={11} />
            {event.location}
          </span>
          {away && (
            <span className="inline-flex items-center gap-0.5 text-blue-400">
              <Plane size={11} />
              déplacement
            </span>
          )}
        </div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mt-0.5">
          {EVENT_TYPE_LABEL_FR[event.type]}
        </p>
      </div>
      <ChevronRight size={16} className="flex-none text-muted-foreground/60" />
    </Link>
  );
}
