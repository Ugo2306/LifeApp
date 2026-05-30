"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { ModuleHeader } from "@/components/module-header";
import { SubTabs } from "@/components/sub-tabs";
import { EventRow } from "@/components/calendar/event-row";
import { MonthGrid } from "@/components/calendar/month-grid";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { SEED_EVENTS, STORAGE_KEYS } from "@/lib/data/seed";
import {
  addDays,
  MONTH_FULL_FR,
  startOfDay,
  startOfWeek,
  toISODate,
} from "@/lib/utils";
import {
  EVENT_TYPE_EMOJI,
  type CalendarEvent,
} from "@/lib/types/calendar";
import { eventsOnDate } from "@/lib/logic/calendar-sync";
import { cn } from "@/lib/utils";

type ViewMode = "month" | "week";

export function CalendarShell({ view }: { view: ViewMode }) {
  const [events] = usePersistentState<CalendarEvent[]>(
    STORAGE_KEYS.events,
    SEED_EVENTS,
  );

  const today = startOfDay(new Date());
  const [reference, setReference] = useState<Date>(today);
  const [selectedISO, setSelectedISO] = useState<string>(toISODate(today));

  const tabs = [
    { value: "month", label: "Mois", href: "/calendar" },
    { value: "week", label: "Semaine", href: "/calendar/week" },
  ];

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader
        eyebrow={`${MONTH_FULL_FR[reference.getMonth()]} ${reference.getFullYear()}`}
        title="Agenda."
      />

      <SubTabs tabs={tabs} active={view} />

      {view === "month" ? (
        <MonthSection
          reference={reference}
          setReference={setReference}
          events={events}
          selectedISO={selectedISO}
          setSelectedISO={setSelectedISO}
        />
      ) : (
        <WeekSection
          reference={reference}
          setReference={setReference}
          events={events}
        />
      )}

      <Link
        href="/calendar/event/new"
        aria-label="Créer un événement"
        className="fixed right-4 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center active:scale-95 transition-transform"
        style={{
          bottom: "calc(var(--safe-bottom) + 96px)",
          boxShadow: "0 12px 32px hsl(var(--primary) / 0.45)",
        }}
      >
        <Plus size={24} strokeWidth={2.5} />
      </Link>
    </main>
  );
}

function MonthSection({
  reference,
  setReference,
  events,
  selectedISO,
  setSelectedISO,
}: {
  reference: Date;
  setReference: (d: Date) => void;
  events: CalendarEvent[];
  selectedISO: string;
  setSelectedISO: (iso: string) => void;
}) {
  const dayEvents = eventsOnDate(events, selectedISO);

  function shift(months: number) {
    const next = new Date(reference);
    next.setMonth(next.getMonth() + months);
    setReference(next);
  }

  return (
    <>
      <section className="glass rounded-3xl p-4 space-y-4">
        <header className="flex items-center justify-between">
          <button
            onClick={() => shift(-1)}
            aria-label="Mois précédent"
            className="h-9 w-9 rounded-full glass inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <ChevronLeft size={16} />
          </button>
          <p className="text-sm font-medium">
            {MONTH_FULL_FR[reference.getMonth()]} {reference.getFullYear()}
          </p>
          <button
            onClick={() => shift(1)}
            aria-label="Mois suivant"
            className="h-9 w-9 rounded-full glass inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <ChevronRight size={16} />
          </button>
        </header>
        <MonthGrid
          reference={reference}
          events={events}
          selected={selectedISO}
          onSelect={setSelectedISO}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground px-1">
          {formatDayHeading(selectedISO)}
        </h2>
        {dayEvents.length === 0 ? (
          <div className="glass rounded-3xl p-6 text-center text-sm text-muted-foreground">
            Aucun événement ce jour.
          </div>
        ) : (
          <div className="glass rounded-3xl divide-y divide-border overflow-hidden">
            {dayEvents.map((e) => (
              <EventRow key={e.id} event={e} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function WeekSection({
  reference,
  setReference,
  events,
}: {
  reference: Date;
  setReference: (d: Date) => void;
  events: CalendarEvent[];
}) {
  const weekStart = startOfWeek(reference);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  function shift(weeks: number) {
    const next = new Date(reference);
    next.setDate(next.getDate() + weeks * 7);
    setReference(next);
  }

  const today = toISODate(startOfDay(new Date()));

  return (
    <>
      <section className="glass rounded-3xl p-4">
        <header className="flex items-center justify-between mb-3">
          <button
            onClick={() => shift(-1)}
            aria-label="Semaine précédente"
            className="h-9 w-9 rounded-full glass inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <ChevronLeft size={16} />
          </button>
          <p className="text-sm font-medium tabular-nums">
            {String(weekStart.getDate()).padStart(2, "0")} —{" "}
            {String(addDays(weekStart, 6).getDate()).padStart(2, "0")}{" "}
            {MONTH_FULL_FR[weekStart.getMonth()]}
          </p>
          <button
            onClick={() => shift(1)}
            aria-label="Semaine suivante"
            className="h-9 w-9 rounded-full glass inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <ChevronRight size={16} />
          </button>
        </header>
      </section>

      <div className="space-y-3">
        {days.map((d) => {
          const iso = toISODate(d);
          const dayEvents = eventsOnDate(events, iso);
          const isToday = iso === today;
          return (
            <section key={iso} className="glass rounded-3xl overflow-hidden">
              <header
                className={cn(
                  "flex items-baseline justify-between px-4 py-3 border-b border-border",
                  isToday && "bg-primary/8",
                )}
              >
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    {d.toLocaleDateString("fr-FR", { weekday: "long" })}
                  </p>
                  <p className="text-base font-semibold tabular-nums">
                    {d.getDate()} {MONTH_FULL_FR[d.getMonth()].slice(0, 3)}.
                  </p>
                </div>
                {isToday && (
                  <span className="text-[10px] uppercase tracking-wider text-primary font-medium">
                    Aujourd&apos;hui
                  </span>
                )}
                {dayEvents.length > 0 && (
                  <div className="flex gap-1">
                    {dayEvents.map((e) => (
                      <span
                        key={e.id}
                        className="text-base"
                        aria-hidden
                        title={e.title}
                      >
                        {EVENT_TYPE_EMOJI[e.type]}
                      </span>
                    ))}
                  </div>
                )}
              </header>
              {dayEvents.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted-foreground">
                  —
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {dayEvents.map((e) => (
                    <EventRow key={e.id} event={e} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function formatDayHeading(iso: string): string {
  const d = new Date(iso);
  return d
    .toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .replace(/^./, (c) => c.toUpperCase());
}
