"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { EventForm } from "@/components/calendar/event-form";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { SEED_EVENTS, STORAGE_KEYS } from "@/lib/data/seed";
import type { CalendarEvent } from "@/lib/types/calendar";

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [events, setEvents] = usePersistentState<CalendarEvent[]>(
    STORAGE_KEYS.events,
    SEED_EVENTS,
  );

  const isNew = id === "new";
  const initial = isNew ? undefined : events.find((e) => e.id === id);

  function handleSubmit(event: CalendarEvent) {
    setEvents((prev) => {
      if (prev.some((e) => e.id === event.id)) {
        return prev.map((e) => (e.id === event.id ? event : e));
      }
      return [...prev, event];
    });
    router.push("/calendar");
  }

  function handleDelete(idToRemove: string) {
    setEvents((prev) => prev.filter((e) => e.id !== idToRemove));
    router.push("/calendar");
  }

  return (
    <main className="px-4 py-4 space-y-4">
      <header className="flex items-center gap-2">
        <Link
          href="/calendar"
          aria-label="Retour"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full active:scale-95 transition-transform -ml-2"
        >
          <ChevronLeft size={22} />
        </Link>
        <h1 className="text-xl font-semibold">
          {isNew ? "Nouvel événement" : "Modifier"}
        </h1>
      </header>
      <EventForm
        initial={initial}
        onSubmit={handleSubmit}
        onDelete={isNew ? undefined : handleDelete}
      />
    </main>
  );
}
