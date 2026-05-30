import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { CarbRecommendation } from "@/lib/logic/nutrition-adapt";
import { cn } from "@/lib/utils";

export function CarbBanner({ reco }: { reco: CarbRecommendation }) {
  const Icon =
    reco.bucket === "high"
      ? TrendingUp
      : reco.bucket === "low"
        ? TrendingDown
        : Minus;

  const tint =
    reco.bucket === "high"
      ? "primary"
      : reco.bucket === "low"
        ? "blue"
        : "neutral";

  return (
    <section
      className={cn(
        "glass rounded-3xl p-4 flex items-center gap-3",
        tint === "primary" && "border-primary/40",
        tint === "blue" && "border-blue-400/40",
      )}
      style={{
        background:
          tint === "primary"
            ? "linear-gradient(135deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.04) 100%)"
            : tint === "blue"
              ? "linear-gradient(135deg, hsl(220 70% 50% / 0.18) 0%, hsl(220 70% 50% / 0.04) 100%)"
              : undefined,
      }}
    >
      <div
        className={cn(
          "flex-none h-10 w-10 rounded-2xl flex items-center justify-center",
          tint === "primary" && "bg-primary/20 text-primary",
          tint === "blue" && "bg-blue-500/20 text-blue-400",
          tint === "neutral" && "bg-muted text-muted-foreground",
        )}
      >
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] uppercase tracking-wider font-medium opacity-80">
          {reco.label}
        </p>
        <p className="text-sm">{reco.hint}</p>
      </div>
    </section>
  );
}
