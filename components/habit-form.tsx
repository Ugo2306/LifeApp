"use client";

import { useActionState, useState } from "react";
import { cn } from "@/lib/utils";
import type { Habit } from "@/lib/types";
import type { FormState } from "@/app/habits/actions";

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

const DAYS = [
  { d: 1, label: "L" },
  { d: 2, label: "M" },
  { d: 3, label: "M" },
  { d: 4, label: "J" },
  { d: 5, label: "V" },
  { d: 6, label: "S" },
  { d: 0, label: "D" },
];

const initialState: FormState = {};

export function HabitForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  initial?: Habit;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  const [emoji, setEmoji] = useState(initial?.emoji ?? "✅");
  const [color, setColor] = useState(initial?.color ?? COLORS[0]);
  const [freq, setFreq] = useState(initial?.frequency_type ?? "daily");
  const [days, setDays] = useState<number[]>(initial?.frequency_days ?? []);

  function toggleDay(d: number) {
    setDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  }

  return (
    <form action={formAction} className="space-y-6 pb-8">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Nom</label>
        <input
          name="name"
          required
          defaultValue={initial?.name}
          placeholder="Méditer 10 minutes"
          className="w-full h-12 rounded-xl border border-input bg-card px-4 outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Emoji</label>
        <input
          name="emoji"
          value={emoji}
          onChange={(e) => setEmoji(e.target.value.slice(0, 4))}
          maxLength={4}
          className="w-full h-12 rounded-xl border border-input bg-card px-4 text-2xl text-center outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Couleur</label>
        <div className="flex flex-wrap gap-3">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Couleur ${c}`}
              className={cn(
                "h-11 w-11 rounded-full border-2 transition-transform active:scale-90",
                color === c ? "border-foreground" : "border-transparent",
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <input type="hidden" name="color" value={color} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Fréquence</label>
        <div className="grid grid-cols-3 gap-2">
          <FreqBtn active={freq === "daily"} onClick={() => setFreq("daily")}>
            Quotidien
          </FreqBtn>
          <FreqBtn active={freq === "weekly"} onClick={() => setFreq("weekly")}>
            X fois / sem.
          </FreqBtn>
          <FreqBtn active={freq === "custom"} onClick={() => setFreq("custom")}>
            Jours précis
          </FreqBtn>
        </div>
        <input type="hidden" name="frequency_type" value={freq} />

        {freq === "weekly" && (
          <div className="pt-2">
            <label className="text-sm text-muted-foreground">
              Cible par semaine
            </label>
            <input
              type="number"
              name="target_per_week"
              min={1}
              max={7}
              defaultValue={initial?.target_per_week ?? 3}
              className="w-full h-12 rounded-xl border border-input bg-card px-4 mt-1 outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}

        {freq === "custom" && (
          <div className="flex gap-2 pt-2 justify-between">
            {DAYS.map(({ d, label }) => {
              const on = days.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={cn(
                    "h-11 w-11 rounded-full border-2 font-semibold text-sm transition-colors active:scale-95",
                    on
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-foreground",
                  )}
                >
                  {label}
                  <input
                    type="checkbox"
                    name={`day_${d}`}
                    checked={on}
                    readOnly
                    className="hidden"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Rappel (optionnel)</label>
        <input
          type="time"
          name="reminder_time"
          defaultValue={initial?.reminder_time?.slice(0, 5) ?? ""}
          className="w-full h-12 rounded-xl border border-input bg-card px-4 outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {state.error && (
        <p className="text-sm text-destructive animate-fade-in">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-medium disabled:opacity-60 active:scale-[0.99] transition-transform"
      >
        {pending ? "..." : submitLabel}
      </button>
    </form>
  );
}

function FreqBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-11 rounded-xl border-2 text-sm font-medium transition-colors active:scale-95 px-2",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "border-border text-foreground",
      )}
    >
      {children}
    </button>
  );
}
