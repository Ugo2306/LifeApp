import { cn } from "@/lib/utils";

export function StatPill({
  label,
  value,
  hint,
  icon,
  accent,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: "primary" | "neutral" | "warning";
  className?: string;
}) {
  return (
    <div className={cn("glass rounded-2xl p-4 space-y-1.5", className)}>
      <div
        className={cn(
          "inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider",
          accent === "primary" && "text-primary",
          accent === "warning" && "text-destructive",
          (!accent || accent === "neutral") && "text-muted-foreground",
        )}
      >
        {icon}
        {label}
      </div>
      <p className="text-2xl font-semibold tabular-nums tracking-tight display-sm">
        {value}
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
