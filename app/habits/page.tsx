import { LogOut } from "lucide-react";
import { getDashboardData } from "@/lib/habits/queries";
import { ThemeToggle } from "@/components/theme-toggle";
import { SegmentedTabs, type Period } from "@/components/segmented-tabs";
import { TodayView } from "@/components/views/today-view";
import { WeekView } from "@/components/views/week-view";
import { MonthView } from "@/components/views/month-view";
import { YearView } from "@/components/views/year-view";

export const dynamic = "force-dynamic";

const VALID: Period[] = ["today", "week", "month", "year"];

export default async function HabitsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: rawPeriod } = await searchParams;
  const period: Period = VALID.includes(rawPeriod as Period)
    ? (rawPeriod as Period)
    : "today";

  const { habits, allLogs, habitsToday } = await getDashboardData();

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <div className="flex items-center justify-end gap-2 -mb-1">
        <ThemeToggle />
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            aria-label="Se déconnecter"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full glass text-foreground active:scale-95 transition-transform"
          >
            <LogOut size={18} />
          </button>
        </form>
      </div>

      <SegmentedTabs active={period} />

      {period === "today" && (
        <TodayView habits={habits} allLogs={allLogs} habitsToday={habitsToday} />
      )}
      {period === "week" && <WeekView habits={habits} allLogs={allLogs} />}
      {period === "month" && <MonthView habits={habits} allLogs={allLogs} />}
      {period === "year" && <YearView habits={habits} allLogs={allLogs} />}
    </main>
  );
}
