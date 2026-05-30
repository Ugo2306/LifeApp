import { SLOT_LABEL_FR, type Meal } from "@/lib/types/nutrition";
import { cn } from "@/lib/utils";

export function MealCard({
  meal,
  onClick,
  active = false,
}: {
  meal: Meal;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left card-cream rounded-[24px] p-4 active:scale-[0.99] transition-all",
        active && "ring-2 ring-primary",
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className="flex-none h-12 w-12 rounded-2xl flex items-center justify-center text-2xl"
          style={{
            background: `linear-gradient(135deg, ${meal.color}38 0%, ${meal.color}14 100%)`,
            boxShadow: `inset 0 1px 0 ${meal.color}33`,
          }}
        >
          <span aria-hidden>{meal.emoji}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate text-[hsl(var(--card-foreground))]">
            {meal.name}
          </p>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--card-foreground))]/55 mt-0.5">
            <span>{SLOT_LABEL_FR[meal.slot]}</span>
            <span>·</span>
            <span className="tabular-nums">{meal.macros.kcal} kcal</span>
            <span>·</span>
            <span className="tabular-nums">{meal.macros.protein}g P</span>
          </div>
          {meal.tags.length > 0 && (
            <div className="flex gap-1 mt-1.5">
              {meal.tags.map((t) => (
                <span
                  key={t}
                  className="text-[10px] px-1.5 py-0.5 rounded-md bg-[hsl(var(--cocoa-deep))]/8 text-[hsl(var(--card-foreground))]/65"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
