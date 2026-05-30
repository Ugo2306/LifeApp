import { Flame } from "lucide-react";
import type { WeekTimelineDay } from "@/lib/habits/stats";
import { cn } from "@/lib/utils";

export function WeekTimeline({
  days,
  streak,
  title = "Cette semaine",
}: {
  days: WeekTimelineDay[];
  streak: number;
  title?: string;
}) {
  return (
    <section className="glass rounded-3xl p-5 space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-sm font-medium">{title}</h2>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
            <Flame size={14} fill="currentColor" />
            {streak} jour{streak > 1 ? "s" : ""}
          </span>
        )}
      </header>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d, i) => (
          <DayCell
            key={d.date}
            day={d}
            prev={days[i - 1]}
            next={days[i + 1]}
          />
        ))}
      </div>
    </section>
  );
}

function DayCell({
  day,
  prev,
  next,
}: {
  day: WeekTimelineDay;
  prev?: WeekTimelineDay;
  next?: WeekTimelineDay;
}) {
  const fullyDone = day.scheduled > 0 && day.ratio === 1;
  const partial = day.scheduled > 0 && day.completed > 0 && !fullyDone;
  const empty = day.scheduled > 0 && day.completed === 0;
  const off = day.scheduled === 0 && !day.isFuture;

  const linkLeft = fullyDone && prev?.scheduled && prev.ratio === 1;
  const linkRight = fullyDone && next?.scheduled && next.ratio === 1;

  return (
    <div className="flex flex-col items-center gap-2 relative">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
        {day.dayLabel}
      </span>

      <div className="relative h-11 w-full flex items-center justify-center">
        {linkLeft && (
          <span
            aria-hidden
            className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-[3px] bg-primary/50"
          />
        )}
        {linkRight && (
          <span
            aria-hidden
            className="absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-primary/50"
          />
        )}

        <div
          className={cn(
            "relative h-9 w-9 rounded-full flex items-center justify-center text-[11px] font-semibold tabular-nums transition-all",
            fullyDone && "bg-primary text-primary-foreground",
            partial && "bg-primary/15 text-foreground border border-primary/30",
            empty && "border border-border text-muted-foreground",
            off && "border border-dashed border-border text-muted-foreground/50",
            day.isFuture && "border border-dashed border-border text-muted-foreground/30",
            day.isToday && "ring-2 ring-foreground/40 ring-offset-2 ring-offset-card",
          )}
          style={
            fullyDone
              ? { boxShadow: "0 4px 16px hsl(var(--primary) / 0.4)" }
              : undefined
          }
        >
          {day.scheduled === 0 ? "—" : `${day.completed}/${day.scheduled}`}
        </div>
      </div>
    </div>
  );
}
