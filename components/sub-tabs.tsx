import Link from "next/link";
import { cn } from "@/lib/utils";

export type SubTab = {
  value: string;
  label: string;
  href: string;
};

export function SubTabs({
  tabs,
  active,
}: {
  tabs: SubTab[];
  active: string;
}) {
  return (
    <div
      className="card-translucent rounded-full p-1 grid gap-0.5 sticky top-2 z-30"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((t) => {
        const isActive = active === t.value;
        return (
          <Link
            key={t.value}
            href={t.href}
            scroll={false}
            className={cn(
              "h-10 rounded-full text-sm font-medium flex items-center justify-center transition-all duration-200 active:scale-95 px-2",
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
