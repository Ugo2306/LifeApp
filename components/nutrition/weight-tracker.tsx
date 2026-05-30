"use client";

import { useMemo, useState } from "react";
import { Plus, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { SEED_WEIGHT, STORAGE_KEYS } from "@/lib/data/seed";
import type { WeightEntry } from "@/lib/types/nutrition";
import { toISODate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function WeightTracker() {
  const [entries, setEntries] = usePersistentState<WeightEntry[]>(
    STORAGE_KEYS.weight,
    SEED_WEIGHT,
  );

  const [showInput, setShowInput] = useState(false);
  const [weight, setWeight] = useState("");
  const [date, setDate] = useState(toISODate(new Date()));

  function addEntry(e: React.FormEvent) {
    e.preventDefault();
    const kg = parseFloat(weight.replace(",", "."));
    if (!kg || kg < 20 || kg > 300) return;
    setEntries((prev) => {
      const others = prev.filter((p) => p.date !== date);
      return [...others, { date, kg }].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
    });
    setWeight("");
    setShowInput(false);
  }

  const sorted = useMemo(
    () => [...entries].sort((a, b) => a.date.localeCompare(b.date)),
    [entries],
  );

  const latest = sorted[sorted.length - 1];
  const previous = sorted[sorted.length - 2];
  const delta =
    latest && previous
      ? Math.round((latest.kg - previous.kg) * 10) / 10
      : 0;

  const min = sorted.length > 0 ? Math.min(...sorted.map((e) => e.kg)) : 0;
  const max = sorted.length > 0 ? Math.max(...sorted.map((e) => e.kg)) : 0;
  const range = max - min || 1;

  return (
    <>
      <section className="glass rounded-3xl p-5 space-y-4">
        <header className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium">Poids actuel</h2>
          {delta !== 0 && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium tabular-nums",
                delta > 0 ? "text-destructive" : "text-primary",
              )}
            >
              {delta > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {delta > 0 ? "+" : ""}
              {delta} kg
            </span>
          )}
        </header>

        {latest ? (
          <p className="display text-5xl tabular-nums">
            {latest.kg.toFixed(1)}
            <span className="text-base text-muted-foreground font-normal ml-2">
              kg
            </span>
          </p>
        ) : (
          <p className="text-muted-foreground">Aucune mesure</p>
        )}

        {sorted.length >= 2 && (
          <Sparkline entries={sorted} min={min} max={max} range={range} />
        )}
      </section>

      {showInput ? (
        <form
          onSubmit={addEntry}
          className="glass rounded-3xl p-4 space-y-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 rounded-xl glass px-3 outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="number"
              step="0.1"
              min="20"
              max="300"
              required
              autoFocus
              placeholder="kg"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="h-12 rounded-xl glass px-3 outline-none focus:ring-2 focus:ring-ring tabular-nums"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowInput(false)}
              className="flex-1 h-11 rounded-xl glass font-medium active:scale-[0.99] transition-transform"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-medium active:scale-[0.99] transition-transform"
            >
              Enregistrer
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowInput(true)}
          className="w-full h-12 rounded-xl glass font-medium active:scale-[0.99] transition-transform inline-flex items-center justify-center gap-2"
        >
          <Plus size={16} />
          Ajouter une mesure
        </button>
      )}

      {sorted.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1">
            Historique
          </h2>
          <div className="glass rounded-3xl overflow-hidden divide-y divide-border">
            {[...sorted].reverse().map((e, i) => {
              const prev = sorted[sorted.length - 2 - i];
              const d = prev ? Math.round((e.kg - prev.kg) * 10) / 10 : 0;
              return (
                <div
                  key={e.date}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <span className="text-sm">
                    {new Date(e.date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums">
                      {e.kg.toFixed(1)} kg
                    </span>
                    {prev && (
                      <span
                        className={cn(
                          "text-xs tabular-nums inline-flex items-center gap-0.5",
                          d > 0 && "text-destructive",
                          d < 0 && "text-primary",
                          d === 0 && "text-muted-foreground",
                        )}
                      >
                        {d > 0 ? <TrendingUp size={10} /> : d < 0 ? <TrendingDown size={10} /> : <Minus size={10} />}
                        {d > 0 ? "+" : ""}
                        {d}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

function Sparkline({
  entries,
  min,
  max,
  range,
}: {
  entries: WeightEntry[];
  min: number;
  max: number;
  range: number;
}) {
  const w = 320;
  const h = 80;
  const padX = 4;
  const padY = 8;

  const points = entries.map((e, i) => {
    const x = padX + (i / (entries.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (e.kg - min) / range) * (h - padY * 2);
    return { x, y, e };
  });

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const fill = `${path} L${points[points.length - 1].x.toFixed(1)} ${h} L${points[0].x.toFixed(1)} ${h} Z`;

  return (
    <div className="-mx-1">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fill} fill="url(#weight-fill)" />
        <path
          d={path}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === points.length - 1 ? 3 : 1.5}
            fill="hsl(var(--primary))"
          />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums px-1 pt-1">
        <span>{min.toFixed(1)}</span>
        <span>{max.toFixed(1)}</span>
      </div>
    </div>
  );
}
