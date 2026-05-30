import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Pencil } from "lucide-react";
import { getHabit, getHabitLogs } from "@/lib/habits/queries";
import {
  bestStreakForHabit,
  completionRateForHabit,
  currentStreakForHabit,
  heatmapData,
} from "@/lib/habits/stats";
import { HabitHeatmap } from "@/components/habit-heatmap";
import { HabitStats } from "@/components/habit-stats";
import { DeleteHabitButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function HabitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const habit = await getHabit(id);
  if (!habit) notFound();

  const logs = await getHabitLogs(id, 365);
  const cells = heatmapData(habit, logs, 119);
  const current = currentStreakForHabit(habit, logs);
  const best = bestStreakForHabit(habit, logs);
  const rate7 = completionRateForHabit(habit, logs, 7);
  const rate30 = completionRateForHabit(habit, logs, 30);
  const rate90 = completionRateForHabit(habit, logs, 90);

  return (
    <main className="px-4 py-4 space-y-6">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/habits"
            aria-label="Retour"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full active:scale-95 transition-transform -ml-2"
          >
            <ChevronLeft size={22} />
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl" aria-hidden>
              {habit.emoji}
            </span>
            <h1 className="text-xl font-semibold truncate">{habit.name}</h1>
          </div>
        </div>
        <Link
          href={`/habits/${habit.id}/edit`}
          aria-label="Modifier"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border active:scale-95 transition-transform"
        >
          <Pencil size={18} />
        </Link>
      </header>

      <section className="rounded-2xl bg-card border border-border p-4 space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          17 dernières semaines
        </h2>
        <HabitHeatmap cells={cells} color={habit.color} />
      </section>

      <HabitStats
        current={current}
        best={best}
        rate7={rate7}
        rate30={rate30}
        rate90={rate90}
      />

      <DeleteHabitButton id={habit.id} />
    </main>
  );
}
