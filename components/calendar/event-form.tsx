"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  EVENT_TYPE_LABEL_FR,
  HOME_LOCATION,
  type CalendarEvent,
  type CalendarEventType,
} from "@/lib/types/calendar";
import { cn } from "@/lib/utils";

const TYPES: CalendarEventType[] = [
  "meal-out",
  "birthday",
  "travel",
  "race",
  "other",
];

export function EventForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial?: CalendarEvent;
  onSubmit: (event: CalendarEvent) => void;
  onDelete?: (id: string) => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [date, setDate] = useState(
    initial ? initial.start.slice(0, 10) : new Date().toISOString().slice(0, 10),
  );
  const [time, setTime] = useState(
    initial && !initial.start.endsWith("00:00:00.000Z")
      ? new Date(initial.start).toTimeString().slice(0, 5)
      : "19:00",
  );
  const [endDate, setEndDate] = useState(
    initial ? initial.end.slice(0, 10) : new Date().toISOString().slice(0, 10),
  );
  const [allDay, setAllDay] = useState(
    initial ? initial.start.endsWith("00:00:00.000Z") : false,
  );
  const [location, setLocation] = useState(initial?.location ?? HOME_LOCATION);
  const [type, setType] = useState<CalendarEventType>(initial?.type ?? "other");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const startISO = allDay
      ? `${date}T00:00:00.000Z`
      : new Date(`${date}T${time}:00`).toISOString();
    const endISO = allDay
      ? `${endDate || date}T00:00:00.000Z`
      : new Date(`${date}T${time}:00`).toISOString();

    const event: CalendarEvent = {
      id: initial?.id ?? `e-${Date.now()}`,
      title: title.trim(),
      start: startISO,
      end: type === "travel" ? `${endDate || date}T00:00:00.000Z` : endISO,
      location: location.trim() || HOME_LOCATION,
      type,
      notes: notes.trim() || undefined,
    };

    onSubmit(event);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-8">
      <Field label="Titre">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre de l'événement"
          className="w-full h-12 rounded-xl glass px-4 outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="Type">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "h-11 rounded-xl text-sm font-medium transition-colors active:scale-95 px-2",
                type === t
                  ? "bg-foreground text-background"
                  : "glass text-foreground",
              )}
            >
              {EVENT_TYPE_LABEL_FR[t]}
            </button>
          ))}
        </div>
      </Field>

      <Field label={type === "travel" ? "Du" : "Date"}>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full h-12 rounded-xl glass px-4 outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      {type === "travel" && (
        <Field label="Au">
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full h-12 rounded-xl glass px-4 outline-none focus:ring-2 focus:ring-ring"
          />
        </Field>
      )}

      {type !== "travel" && (
        <>
          <label className="flex items-center gap-3 px-1">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="h-5 w-5 accent-primary"
            />
            <span className="text-sm">Toute la journée</span>
          </label>
          {!allDay && (
            <Field label="Heure">
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-12 rounded-xl glass px-4 outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
          )}
        </>
      )}

      <Field label="Localisation">
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={HOME_LOCATION}
          className="w-full h-12 rounded-xl glass px-4 outline-none focus:ring-2 focus:ring-ring"
        />
        <p className="text-xs text-muted-foreground mt-1.5 px-1">
          Tout ce qui n&apos;est pas «&nbsp;{HOME_LOCATION}&nbsp;» sera marqué comme déplacement.
        </p>
      </Field>

      <Field label="Notes">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-xl glass px-4 py-3 outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </Field>

      <div className="space-y-2 pt-2">
        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-medium active:scale-[0.99] transition-transform"
        >
          {initial ? "Enregistrer" : "Créer"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="w-full h-12 rounded-xl glass font-medium active:scale-[0.99] transition-transform"
        >
          Annuler
        </button>
        {initial && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(initial.id)}
            className="w-full h-12 rounded-xl border border-destructive/40 text-destructive font-medium active:scale-[0.99] transition-transform inline-flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            Supprimer
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium px-1">{label}</label>
      {children}
    </div>
  );
}
