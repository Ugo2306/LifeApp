import { cn } from "@/lib/utils";
import type { Macros } from "@/lib/types/nutrition";

export function MacroSummary({
  macros,
  label,
  className,
}: {
  macros: Macros;
  label?: string;
  className?: string;
}) {
  const total = macros.protein + macros.carbs + macros.fat;
  const pP = total === 0 ? 0 : (macros.protein / total) * 100;
  const pC = total === 0 ? 0 : (macros.carbs / total) * 100;
  const pF = total === 0 ? 0 : (macros.fat / total) * 100;

  return (
    <section
      className={cn("glass rounded-3xl p-5 space-y-4", className)}
    >
      {label && (
        <header className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium">{label}</h2>
          <span className="text-2xl display-sm tabular-nums">
            {macros.kcal}
            <span className="text-xs text-muted-foreground font-normal ml-1">
              kcal
            </span>
          </span>
        </header>
      )}

      <div className="flex h-2 rounded-full overflow-hidden bg-muted/60">
        <span
          style={{ width: `${pP}%`, backgroundColor: "#10b981" }}
        />
        <span
          style={{ width: `${pC}%`, backgroundColor: "#f59e0b" }}
        />
        <span
          style={{ width: `${pF}%`, backgroundColor: "#ec4899" }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <MacroCell color="#10b981" label="Protéines" value={macros.protein} />
        <MacroCell color="#f59e0b" label="Glucides" value={macros.carbs} />
        <MacroCell color="#ec4899" label="Lipides" value={macros.fat} />
      </div>
    </section>
  );
}

function MacroCell({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: number;
}) {
  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-1.5">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <p className="text-base font-semibold tabular-nums">
        {value}
        <span className="text-xs text-muted-foreground font-normal">g</span>
      </p>
    </div>
  );
}
