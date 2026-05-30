import type { HeatmapCell } from "@/lib/habits/stats";

export function HabitHeatmap({
  cells,
  color,
}: {
  cells: HeatmapCell[];
  color: string;
}) {
  const cols: HeatmapCell[][] = [];
  let week: HeatmapCell[] = [];

  if (cells.length === 0) return null;

  const firstDate = new Date(cells[0].date);
  const padding = firstDate.getDay();
  for (let i = 0; i < padding; i++) {
    week.push({ date: "", scheduled: false, completed: false });
  }

  for (const c of cells) {
    week.push(c);
    if (week.length === 7) {
      cols.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) {
      week.push({ date: "", scheduled: false, completed: false });
    }
    cols.push(week);
  }

  return (
    <div className="overflow-x-auto -mx-4 px-4 pb-2">
      <div className="flex gap-1 min-w-max">
        {cols.map((col, i) => (
          <div key={i} className="flex flex-col gap-1">
            {col.map((cell, j) => {
              if (!cell.date) {
                return <div key={j} className="h-3 w-3" />;
              }
              const bg = cell.completed
                ? color
                : cell.scheduled
                  ? "hsl(var(--muted))"
                  : "hsl(var(--muted) / 0.4)";
              return (
                <div
                  key={j}
                  title={`${cell.date}${cell.completed ? " ✓" : ""}`}
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
