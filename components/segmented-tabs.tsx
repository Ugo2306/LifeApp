import Link from "next/link";
import { cn } from "@/lib/utils";

export type Period = "today" | "week" | "month" | "year";

const TABS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export function SegmentedTabs({ active }: { active: Period }) {
  return (
    <div className="card-translucent rounded-full p-1 grid grid-cols-4 gap-0.5 sticky top-2 z-30">
      {TABS.map((t) => {
        const isActive = active === t.value;
        return (
          <Link
            key={t.value}
            href={t.value === "today" ? "/habits" : `/habits?period=${t.value}`}
            scroll={false}
            className={cn(
              "h-10 rounded-full text-sm font-medium flex items-center justify-center transition-all duration-200 active:scale-95",
              isActive
                ? "bg-primary text-primary-foreground shadow-[0_6px_16px_hsl(45_80%_30%/0.4)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
