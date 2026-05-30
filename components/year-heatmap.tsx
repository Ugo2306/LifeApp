import type { YearHeatmapCell } from "@/lib/habits/stats";
import { MONTH_LABELS_FR } from "@/lib/utils";

export function YearHeatmap({ cells }: { cells: YearHeatmapCell[] }) {
  if (cells.length === 0) return null;

  const firstDate = new Date(cells[0].date);
  const padStart =
    firstDate.getDay() === 0 ? 6 : firstDate.getDay() - 1;

  type Col = (YearHeatmapCell | null)[];
  const cols: Col[] = [];
  let col: Col = [];
  for (let i = 0; i < padStart; i++) col.push(null);

  for (const c of cells) {
    col.push(c);
    if (col.length === 7) {
      cols.push(col);
      col = [];
    }
  }
  if (col.length > 0) {
    while (col.length < 7) col.push(null);
    cols.push(col);
  }

  // Month labels — show label at the column where the 1st of the month appears.
  const monthHeaders: { col: number; label: string }[] = [];
  cols.forEach((c, ci) => {
    for (const cell of c) {
      if (cell && cell.date.endsWith("-01")) {
        const m = parseInt(cell.date.slice(5, 7), 10) - 1;
        monthHeaders.push({ col: ci, label: MONTH_LABELS_FR[m] });
        break;
      }
    }
  });

  return (
    <div className="overflow-x-auto -mx-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="inline-block min-w-max">
        <div className="relative h-4 mb-1">
          {monthHeaders.map((h, i) => (
            <span
              key={i}
              className="absolute text-[10px] text-muted-foreground/70"
              style={{ left: `${h.col * 12}px` }}
            >
              {h.label}
            </span>
          ))}
        </div>
        <div className="flex gap-[2px]">
          {cols.map((c, i) => (
            <div key={i} className="flex flex-col gap-[2px]">
              {c.map((cell, j) => (
                <Cell key={j} cell={cell} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Cell({ cell }: { cell: YearHeatmapCell | null }) {
  if (!cell) return <div className="h-[10px] w-[10px]" />;
  if (cell.isFuture) {
    return (
      <div
        className="h-[10px] w-[10px] rounded-[2px]"
        style={{ backgroundColor: "hsl(var(--muted) / 0.35)" }}
      />
    );
  }
  if (cell.scheduled === 0) {
    return (
      <div
        className="h-[10px] w-[10px] rounded-[2px]"
        style={{ backgroundColor: "hsl(var(--muted) / 0.6)" }}
      />
    );
  }

  const intensity = Math.max(0.12, cell.ratio);
  return (
    <div
      title={`${cell.date} — ${Math.round(cell.ratio * 100)}%`}
      className="h-[10px] w-[10px] rounded-[2px] transition-colors"
      style={{ backgroundColor: `hsl(var(--primary) / ${intensity})` }}
    />
  );
}
