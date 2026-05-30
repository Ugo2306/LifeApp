import { Clock, Flame } from "lucide-react";
import {
  CATEGORY_COLOR,
  CATEGORY_LABEL_FR,
  type Workout,
} from "@/lib/types/workout";
import { cn } from "@/lib/utils";

export function WorkoutCard({
  workout,
  active = false,
  onClick,
}: {
  workout: Workout;
  active?: boolean;
  onClick?: () => void;
}) {
  const color = CATEGORY_COLOR[workout.category];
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
            background: `linear-gradient(135deg, ${color}38 0%, ${color}14 100%)`,
            boxShadow: `inset 0 1px 0 ${color}33`,
          }}
        >
          <span aria-hidden>{workout.emoji}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate text-[hsl(var(--card-foreground))]">
            {workout.name}
          </p>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--card-foreground))]/55 mt-0.5">
            <span
              className="px-1.5 py-0.5 rounded-md"
              style={{
                backgroundColor: `${color}28`,
                color,
              }}
            >
              {CATEGORY_LABEL_FR[workout.category]}
            </span>
            {workout.durationMin > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock size={11} />
                {workout.durationMin} min
              </span>
            )}
            <IntensityDots intensity={workout.intensity} />
          </div>
        </div>
      </div>
    </button>
  );
}

function IntensityDots({ intensity }: { intensity: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <Flame size={11} className="text-[hsl(var(--card-foreground))]/45" />
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "h-1 w-1 rounded-full",
            i <= intensity
              ? "bg-[hsl(var(--card-foreground))]"
              : "bg-[hsl(var(--card-foreground))]/15",
          )}
        />
      ))}
    </span>
  );
}
