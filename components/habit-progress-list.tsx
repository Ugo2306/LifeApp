import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { PerHabitStat } from "@/lib/habits/stats";
import { cn } from "@/lib/utils";

export function HabitProgressList({
  stats,
  title,
}: {
  stats: PerHabitStat[];
  title?: string;
}) {
  if (stats.length === 0) return null;

  return (
    <section className="space-y-3">
      {title && (
        <h2 className="text-sm font-medium text-muted-foreground px-1">
          {title}
        </h2>
      )}
      <div className="glass rounded-3xl divide-y divide-border overflow-hidden">
        {stats.map(({ habit, scheduled, completed, rate }) => {
          const r = scheduled === 0 ? 0 : rate;
          return (
            <Link
              key={habit.id}
              href={`/habits/${habit.id}`}
              className="flex items-center gap-3 p-4 active:bg-foreground/5 transition-colors"
            >
              <div
                className="flex-none h-10 w-10 rounded-xl flex items-center justify-center text-xl"
                style={{ backgroundColor: `${habit.color}28` }}
              >
                <span aria-hidden>{habit.emoji}</span>
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium truncate">{habit.name}</p>
                  <span className="text-sm tabular-nums text-muted-foreground flex-none">
                    {completed}/{scheduled}
                  </span>
                </div>
                <div className="relative h-1.5 rounded-full bg-muted/60 overflow-hidden">
                  <div
                    className={cn("absolute inset-y-0 left-0 rounded-full transition-all")}
                    style={{
                      width: `${r}%`,
                      backgroundColor: habit.color,
                    }}
                  />
                </div>
              </div>
              <ChevronRight
                size={16}
                className="flex-none text-muted-foreground/60"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
