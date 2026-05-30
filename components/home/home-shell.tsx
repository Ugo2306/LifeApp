"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Calendar as CalendarIcon,
  Check,
  Dumbbell,
  Flame,
  Languages,
  Search,
  StickyNote,
  Wallet,
} from "lucide-react";
import { usePersistentState } from "@/hooks/use-persistent-state";
import {
  SEED_ACCOUNTS,
  SEED_EVENTS,
  SEED_MEAL_PLAN,
  SEED_REFERENCES,
  SEED_VOCAB,
  SEED_WEALTH_HISTORY,
  SEED_WORKOUT_PLAN,
  STORAGE_KEYS,
} from "@/lib/data/seed";
import { getMeals } from "@/lib/data/meals";
import { getWorkouts } from "@/lib/data/workouts";
import {
  deriveOutSlots,
  eventsOnDate,
  findUpcomingTargetEvent,
} from "@/lib/logic/calendar-sync";
import { loadBucket, weekLoadScore } from "@/lib/logic/workout-load";
import { carbRecommendation } from "@/lib/logic/nutrition-adapt";
import {
  CATEGORY_COLOR,
  CATEGORY_LABEL_FR,
  type WorkoutPlanEntry,
} from "@/lib/types/workout";
import {
  EVENT_TYPE_EMOJI,
  type CalendarEvent,
} from "@/lib/types/calendar";
import type { Account } from "@/lib/types/wealth";
import type { VocabEntry } from "@/lib/types/languages";
import type { Reference } from "@/lib/types/references";
import {
  MEAL_SLOTS,
  SLOT_LABEL_FR,
  type MealPlanEntry,
} from "@/lib/types/nutrition";
import {
  addDays,
  startOfDay,
  startOfWeek,
  toISODate,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

export function HomeShell() {
  const meals = getMeals();
  const workouts = getWorkouts();

  const [events] = usePersistentState<CalendarEvent[]>(
    STORAGE_KEYS.events,
    SEED_EVENTS,
  );
  const [mealPlan] = usePersistentState<MealPlanEntry[]>(
    STORAGE_KEYS.mealPlan,
    SEED_MEAL_PLAN,
  );
  const [workoutPlan] = usePersistentState<WorkoutPlanEntry[]>(
    STORAGE_KEYS.workoutPlan,
    SEED_WORKOUT_PLAN,
  );
  const [accounts] = usePersistentState<Account[]>(
    STORAGE_KEYS.accounts,
    SEED_ACCOUNTS,
  );
  const [vocab] = usePersistentState<VocabEntry[]>(
    STORAGE_KEYS.vocab,
    SEED_VOCAB,
  );
  const [refs] = usePersistentState<Reference[]>(
    STORAGE_KEYS.references,
    SEED_REFERENCES,
  );

  const today = startOfDay(new Date());
  const todayISO = toISODate(today);
  const weekStart = startOfWeek(today);
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    toISODate(addDays(weekStart, i)),
  );

  const outSlots = deriveOutSlots(events);
  const target = findUpcomingTargetEvent(events, 60);
  const todayEvents = eventsOnDate(events, todayISO);
  const tomorrowEvents = eventsOnDate(events, toISODate(addDays(today, 1)));

  const score = weekLoadScore(workoutPlan, workouts, weekDates);
  const reco = carbRecommendation(loadBucket(score));

  const todayWorkoutEntry = workoutPlan.find((p) => p.date === todayISO);
  const todayWorkout = todayWorkoutEntry?.workoutId
    ? (workouts.find((w) => w.id === todayWorkoutEntry.workoutId) ?? null)
    : null;

  const mealById = new Map(meals.map((m) => [m.id, m]));
  const todayMeals = MEAL_SLOTS.map((slot) => {
    const key = `${todayISO}:${slot}`;
    const out = outSlots.get(key);
    const entry = mealPlan.find((p) => p.date === todayISO && p.slot === slot);
    const meal = entry?.mealId ? mealById.get(entry.mealId) : null;
    return { slot, meal, out };
  });

  const dateLabel = today
    .toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    })
    .replace(/\./g, "");

  return (
    <main className="px-4 pt-4 pb-6 space-y-5">
      <header className="flex items-center justify-between">
        <span className="display text-2xl text-primary tracking-tight uppercase">
          LifeApp
        </span>
        <button
          aria-label="Rechercher"
          className="h-11 w-11 rounded-full glass-warm inline-flex items-center justify-center active:scale-95 transition-transform"
        >
          <Search size={18} />
        </button>
      </header>

      <section className="space-y-2 pt-2 pb-1">
        <h1 className="display text-[3.25rem]">
          Welcome Back!
          <br />
          <span className="text-muted-foreground">Aujourd&apos;hui.</span>
        </h1>
        <Link
          href="/calendar"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground active:opacity-70 transition-opacity"
        >
          <CalendarIcon size={14} />
          <span className="capitalize">{dateLabel}</span>
          <ArrowUpRight size={14} />
        </Link>
      </section>

      {/* Row 1 — Schedule (cream wide) + Notes (cocoa narrow) */}
      <div className="grid grid-cols-5 gap-3">
        <ScheduleCard
          className="col-span-3"
          events={todayEvents}
        />
        <NotesCard
          className="col-span-2"
          tomorrowEvents={tomorrowEvents}
          target={target}
        />
      </div>

      {/* Row 2 — Workout (yellow accent) + Tasks (cream) */}
      <div className="grid grid-cols-5 gap-3">
        <WorkoutAccentCard
          className="col-span-3"
          workout={todayWorkout}
          load={score}
          reco={reco.label}
        />
        <TasksCard className="col-span-2" />
      </div>

      {/* Row 3 — Nutrition strip */}
      <NutritionStripCard meals={todayMeals} />

      {/* Row 4 — Wealth + Languages */}
      <div className="grid grid-cols-5 gap-3">
        <WealthMiniCard className="col-span-3" accounts={accounts} />
        <LanguagesMiniCard className="col-span-2" vocab={vocab} />
      </div>

      {/* Row 5 — References strip */}
      <ReferencesMiniCard refs={refs} />
    </main>
  );
}

/* ---------- Cards ---------- */

function ScheduleCard({
  events,
  className,
}: {
  events: CalendarEvent[];
  className?: string;
}) {
  return (
    <Link
      href="/calendar"
      className={cn(
        "card-cream rounded-[28px] p-4 flex flex-col gap-3 active:scale-[0.99] transition-transform min-h-[180px]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight">Schedule</h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/8 inline-flex items-center justify-center text-[hsl(var(--card-foreground))]/60">
          <ArrowUpRight size={14} />
        </span>
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-[hsl(var(--card-foreground))]/55">
          Rien aujourd&apos;hui.
        </p>
      ) : (
        <div className="space-y-2 flex-1">
          {events.slice(0, 2).map((e, i) => (
            <SchedulePill
              key={e.id}
              event={e}
              dark={i === 0}
            />
          ))}
        </div>
      )}
    </Link>
  );
}

function SchedulePill({
  event,
  dark,
}: {
  event: CalendarEvent;
  dark: boolean;
}) {
  const start = new Date(event.start);
  const isAllDay = start.getHours() === 0 && start.getMinutes() === 0;
  const time = isAllDay
    ? "All day"
    : start.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
  return (
    <div
      className={cn(
        "rounded-2xl px-3 py-2.5 flex flex-col gap-0.5",
        dark
          ? "bg-[hsl(var(--cocoa-deep))] text-[hsl(var(--cream))]"
          : "bg-[hsl(var(--cocoa-deep))]/6 text-[hsl(var(--card-foreground))]",
      )}
    >
      <p
        className={cn(
          "text-[10px] uppercase tracking-wider tabular-nums",
          dark
            ? "text-[hsl(var(--cream))]/60"
            : "text-[hsl(var(--card-foreground))]/55",
        )}
      >
        {time}
        <span className="mx-1">·</span>
        {EVENT_TYPE_EMOJI[event.type]}
      </p>
      <p className="text-sm font-medium truncate">{event.title}</p>
    </div>
  );
}

function NotesCard({
  className,
  tomorrowEvents,
  target,
}: {
  className?: string;
  tomorrowEvents: CalendarEvent[];
  target: CalendarEvent | null;
}) {
  return (
    <Link
      href="/calendar/week"
      className={cn(
        "card-translucent rounded-[28px] p-4 flex flex-col gap-3 active:scale-[0.99] transition-transform min-h-[180px]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight inline-flex items-center gap-1.5">
          <StickyNote size={14} />
          À venir
        </h2>
      </div>

      <div className="space-y-3 flex-1">
        {target && (
          <NoteItem
            title={target.title}
            body={`Course · J−${daysFrom(target.start)}`}
            highlight
          />
        )}
        {tomorrowEvents.slice(0, 2).map((e) => (
          <NoteItem
            key={e.id}
            title={e.title}
            body={`Demain · ${e.location}`}
          />
        ))}
        {!target && tomorrowEvents.length === 0 && (
          <p className="text-xs text-muted-foreground">Rien à signaler.</p>
        )}
      </div>
    </Link>
  );
}

function NoteItem({
  title,
  body,
  highlight,
}: {
  title: string;
  body: string;
  highlight?: boolean;
}) {
  return (
    <div className="space-y-0.5">
      <p
        className={cn(
          "text-sm font-medium truncate",
          highlight && "text-primary",
        )}
      >
        {title}
      </p>
      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-snug">
        {body}
      </p>
    </div>
  );
}

function WorkoutAccentCard({
  workout,
  load,
  reco,
  className,
}: {
  workout: ReturnType<typeof getWorkouts>[number] | null;
  load: number;
  reco: string;
  className?: string;
}) {
  if (!workout) {
    return (
      <Link
        href="/workout"
        className={cn(
          "card-translucent rounded-[28px] p-5 flex flex-col gap-3 active:scale-[0.99] transition-transform min-h-[180px]",
          className,
        )}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold inline-flex items-center gap-1.5">
            <Dumbbell size={14} />
            Workout
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">Aucun workout prévu.</p>
      </Link>
    );
  }

  const color = CATEGORY_COLOR[workout.category];

  return (
    <Link
      href="/workout"
      className={cn(
        "card-accent rounded-[28px] p-5 flex flex-col gap-3 active:scale-[0.99] transition-transform min-h-[180px] relative overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between relative z-10">
        <h2 className="text-sm font-semibold inline-flex items-center gap-1.5">
          <Dumbbell size={14} />
          Workout
        </h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/15 inline-flex items-center justify-center">
          <ArrowUpRight size={14} />
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-end relative z-10">
        <p className="text-3xl mb-1" aria-hidden>
          {workout.emoji}
        </p>
        <p className="text-lg font-semibold tracking-tight leading-tight">
          {workout.name}
        </p>
        <p className="text-xs text-[hsl(var(--primary-foreground))]/70 mt-1">
          {CATEGORY_LABEL_FR[workout.category]}
          {workout.durationMin > 0 && ` · ${workout.durationMin} min`}
          <span className="inline-flex items-center gap-0.5 ml-2">
            <Flame size={10} />
            {workout.intensity}/5
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[hsl(var(--cocoa-deep))]/15 relative z-10">
        <span className="text-[10px] uppercase tracking-wider text-[hsl(var(--primary-foreground))]/70">
          Load · {load}
        </span>
        <span className="text-[10px] uppercase tracking-wider font-medium">
          {reco}
        </span>
      </div>

      {/* Decorative blob */}
      <div
        aria-hidden
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-30"
        style={{
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        }}
      />
    </Link>
  );
}

function TasksCard({ className }: { className?: string }) {
  // Placeholder: 3 "habits" stub. We don't load actual habits here without DB —
  // V1 keeps it light. The card links to /habits for full view.
  const items = [
    { id: "t1", label: "Méditer 10 min", done: true },
    { id: "t2", label: "Lire 20 pages", done: false },
    { id: "t3", label: "5000 pas", done: false },
  ];

  return (
    <Link
      href="/habits"
      className={cn(
        "card-cream rounded-[28px] p-4 flex flex-col gap-2.5 active:scale-[0.99] transition-transform min-h-[180px]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight">Tasks</h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/8 inline-flex items-center justify-center text-[hsl(var(--card-foreground))]/60">
          <ArrowUpRight size={14} />
        </span>
      </div>
      <ul className="space-y-2 flex-1">
        {items.map((t) => (
          <li key={t.id} className="flex items-center gap-2.5">
            <span
              className={cn(
                "h-5 w-5 rounded-full inline-flex items-center justify-center flex-none",
                t.done
                  ? "bg-[hsl(var(--cocoa-deep))] text-[hsl(var(--cream))]"
                  : "border-[1.5px] border-[hsl(var(--cocoa-deep))]/25",
              )}
            >
              {t.done && <Check size={11} strokeWidth={3} />}
            </span>
            <span
              className={cn(
                "text-xs leading-tight",
                t.done &&
                  "line-through text-[hsl(var(--card-foreground))]/45",
              )}
            >
              {t.label}
            </span>
          </li>
        ))}
      </ul>
    </Link>
  );
}

function NutritionStripCard({
  meals,
}: {
  meals: { slot: string; meal: { name: string; emoji: string; color: string } | null | undefined; out?: { reason: string } | undefined }[];
}) {
  return (
    <Link
      href="/nutrition"
      className="card-cream rounded-[28px] p-5 space-y-3 block active:scale-[0.99] transition-transform"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight">Nutrition</h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/8 inline-flex items-center justify-center text-[hsl(var(--card-foreground))]/60">
          <ArrowUpRight size={14} />
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {meals.map(({ slot, meal, out }) => (
          <div key={slot} className="text-center space-y-1.5">
            <p className="text-[9px] uppercase tracking-wider text-[hsl(var(--card-foreground))]/55">
              {SLOT_LABEL_FR[slot as keyof typeof SLOT_LABEL_FR]?.slice(0, 5)}
            </p>
            <div
              className={cn(
                "aspect-square rounded-2xl flex items-center justify-center text-2xl",
                out
                  ? "bg-[hsl(var(--cocoa-deep))]/8 text-[9px] uppercase tracking-wider text-[hsl(var(--card-foreground))]/55"
                  : meal
                    ? ""
                    : "border border-dashed border-[hsl(var(--cocoa-deep))]/15 text-[hsl(var(--card-foreground))]/30 text-base",
              )}
              style={
                meal && !out
                  ? {
                      background: `linear-gradient(135deg, ${meal.color}55 0%, ${meal.color}28 100%)`,
                    }
                  : undefined
              }
              title={out ? out.reason : meal?.name ?? "—"}
            >
              {out ? "Out" : meal ? <span aria-hidden>{meal.emoji}</span> : "—"}
            </div>
          </div>
        ))}
      </div>
    </Link>
  );
}

function daysFrom(iso: string): number {
  const start = new Date(iso);
  const today = new Date();
  return Math.max(
    0,
    Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
  );
}

/* ---------- New mini cards (wealth / languages / references) ---------- */

function WealthMiniCard({
  className,
  accounts,
}: {
  className?: string;
  accounts: Account[];
}) {
  const total = accounts.reduce((s, a) => s + a.value, 0);
  const lastMonth =
    SEED_WEALTH_HISTORY[SEED_WEALTH_HISTORY.length - 2]?.total ?? total;
  const delta = lastMonth === 0 ? 0 : ((total - lastMonth) / lastMonth) * 100;

  return (
    <Link
      href="/wealth"
      className={cn(
        "card-cream rounded-[28px] p-4 flex flex-col gap-3 active:scale-[0.99] transition-transform min-h-[160px]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight inline-flex items-center gap-1.5">
          <Wallet size={14} />
          Patrimoine
        </h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/8 inline-flex items-center justify-center text-[hsl(var(--card-foreground))]/60">
          <ArrowUpRight size={14} />
        </span>
      </div>
      <div className="flex-1 flex flex-col justify-end">
        <p className="text-[10px] uppercase tracking-wider text-[hsl(var(--card-foreground))]/55">
          Net worth
        </p>
        <p className="display text-3xl tabular-nums">{formatEURCompact(total)}</p>
        <p
          className={cn(
            "text-xs tabular-nums mt-0.5",
            delta >= 0 ? "text-[hsl(var(--success))]" : "text-destructive",
          )}
        >
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(2)}% · ce mois
        </p>
      </div>
    </Link>
  );
}

function LanguagesMiniCard({
  className,
  vocab,
}: {
  className?: string;
  vocab: VocabEntry[];
}) {
  const en = vocab.filter((v) => v.language === "en").length;
  const es = vocab.filter((v) => v.language === "es").length;
  const recent = [...vocab]
    .sort((a, b) => b.dateLearned.localeCompare(a.dateLearned))
    .slice(0, 1)[0];

  return (
    <Link
      href="/languages"
      className={cn(
        "card-translucent rounded-[28px] p-4 flex flex-col gap-2 active:scale-[0.99] transition-transform min-h-[160px]",
        className,
      )}
    >
      <h2 className="text-sm font-semibold tracking-tight inline-flex items-center gap-1.5">
        <Languages size={14} />
        Langues
      </h2>
      <div className="flex-1 flex flex-col justify-end gap-2">
        {recent && (
          <div className="space-y-0.5">
            <p className="text-base font-semibold tracking-tight truncate">
              {recent.word}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-2 leading-snug">
              {recent.translation}
            </p>
          </div>
        )}
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground tabular-nums pt-1">
          <span>🇬🇧 {en}</span>
          <span>·</span>
          <span>🇪🇸 {es}</span>
        </div>
      </div>
    </Link>
  );
}

function ReferencesMiniCard({ refs }: { refs: Reference[] }) {
  const recent = [...refs]
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, 4);

  return (
    <Link
      href="/references"
      className="card-cream rounded-[28px] p-5 space-y-3 block active:scale-[0.99] transition-transform"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight inline-flex items-center gap-1.5">
          <Bookmark size={14} />
          References
        </h2>
        <span className="h-7 w-7 rounded-full bg-[hsl(var(--cocoa-deep))]/8 inline-flex items-center justify-center text-[hsl(var(--card-foreground))]/60">
          <ArrowUpRight size={14} />
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {recent.map((r) => (
          <div
            key={r.id}
            className="aspect-square rounded-2xl flex items-center justify-center text-2xl"
            style={{
              background: `linear-gradient(135deg, ${r.color}55, ${r.color}28)`,
              boxShadow: `inset 0 1px 0 ${r.color}40`,
            }}
            title={r.title}
          >
            <span aria-hidden>{r.emoji}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}

function formatEURCompact(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M €`;
  if (n >= 1000) return `${Math.round(n / 1000)}k €`;
  return `${n} €`;
}
