"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { toggleHabitToday } from "@/app/habits/actions";
import type { HabitWithTodayLog } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HabitCard({ habit }: { habit: HabitWithTodayLog }) {
  const [optimistic, setOptimistic] = useState(habit.completed_today);
  const [pulse, setPulse] = useState(false);
  const [pending, startTransition] = useTransition();

  function onToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const prev = optimistic;
    const next = !prev;
    setOptimistic(next);
    if (next) {
      setPulse(true);
      setTimeout(() => setPulse(false), 240);
    }
    startTransition(async () => {
      try {
        await toggleHabitToday(habit.id, prev);
      } catch {
        setOptimistic(prev);
      }
    });
  }

  return (
    <Link
      href={`/habits/${habit.id}`}
      className="group block card-cream rounded-[24px] p-4 active:scale-[0.99] transition-transform"
    >
      <div className="flex items-center gap-4">
        <div
          className="flex-none h-12 w-12 rounded-2xl flex items-center justify-center text-2xl"
          style={{
            background: `linear-gradient(135deg, ${habit.color}38 0%, ${habit.color}14 100%)`,
            boxShadow: `inset 0 1px 0 ${habit.color}33`,
          }}
        >
          <span aria-hidden>{habit.emoji}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "font-medium truncate text-[hsl(var(--card-foreground))] transition-colors",
              optimistic &&
                "line-through text-[hsl(var(--card-foreground))]/50",
            )}
          >
            {habit.name}
          </p>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--card-foreground))]/55">
            {habit.reminder_time && (
              <span className="tabular-nums">
                {habit.reminder_time.slice(0, 5)}
              </span>
            )}
            {habit.frequency_type === "weekly" && (
              <span>{habit.target_per_week}× / sem.</span>
            )}
            {habit.frequency_type === "custom" && (
              <span>{habit.frequency_days.length}j / sem.</span>
            )}
            <ChevronRight
              size={12}
              className="opacity-0 group-active:opacity-50 transition-opacity"
            />
          </div>
        </div>
        <button
          onClick={onToggle}
          disabled={pending}
          aria-label={
            optimistic ? "Marquer comme non fait" : "Marquer comme fait"
          }
          className={cn(
            "flex-none h-11 w-11 rounded-full inline-flex items-center justify-center transition-all",
            optimistic
              ? "bg-[hsl(var(--cocoa-deep))] text-[hsl(var(--cream))]"
              : "border-[1.5px] border-[hsl(var(--cocoa-deep))]/20 text-transparent bg-transparent",
            pulse && "animate-check-pop",
          )}
        >
          <Check size={20} strokeWidth={3} />
        </button>
      </div>
    </Link>
  );
}
