import type { MonthCalendarCell } from "@/lib/habits/stats";
import { cn } from "@/lib/utils";

const HEADER = ["L", "M", "M", "J", "V", "S", "D"];

export function MonthCalendar({ cells }: { cells: MonthCalendarCell[] }) {
  const weeks = Math.ceil(cells.length / 7);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1.5">
        {HEADER.map((d, i) => (
          <div
            key={i}
            className="text-[10px] uppercase tracking-wide text-muted-foreground/70 text-center"
          >
            {d}
          </div>
        ))}
      </div>
      <div
        className="grid grid-cols-7 gap-1.5"
        style={{ gridTemplateRows: `repeat(${weeks}, 1fr)` }}
      >
        {cells.map((c, i) => (
          <DayCell key={i} cell={c} />
        ))}
      </div>
    </div>
  );
}

function DayCell({ cell }: { cell: MonthCalendarCell }) {
  if (!cell.inMonth) return <div className="aspect-square" />;
  const r = cell.ratio;
  const empty = cell.scheduled === 0 && !cell.isFuture;
  const future = cell.isFuture;

  return (
    <div className="aspect-square relative">
      <div
        className={cn(
          "absolute inset-0 rounded-lg flex items-center justify-center text-[11px] tabular-nums font-medium transition-colors",
          future && "bg-muted/30 text-muted-foreground/40",
          empty && "bg-muted/40 text-muted-foreground/60",
          !future && !empty && "text-foreground/90",
          cell.isToday && "ring-2 ring-ring ring-offset-2 ring-offset-card",
        )}
        style={
          !future && !empty
            ? {
                backgroundColor: `hsl(var(--primary) / ${Math.max(0.1, r * 0.95)})`,
                color: r > 0.55 ? "hsl(var(--primary-foreground))" : undefined,
              }
            : undefined
        }
      >
        {cell.day}
      </div>
    </div>
  );
}
