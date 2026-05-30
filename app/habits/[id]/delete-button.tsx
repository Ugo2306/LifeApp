"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteHabit } from "../actions";

export function DeleteHabitButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="w-full h-12 rounded-xl border border-destructive/40 text-destructive font-medium active:scale-[0.99] transition-transform inline-flex items-center justify-center gap-2"
      >
        <Trash2 size={18} />
        Supprimer
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-destructive/40 p-4 space-y-3 animate-fade-in">
      <p className="text-sm">
        Supprimer cette habitude ? Les données seront archivées.
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => setConfirming(false)}
          disabled={pending}
          className="flex-1 h-11 rounded-xl border border-border font-medium active:scale-[0.99] transition-transform"
        >
          Annuler
        </button>
        <button
          onClick={() => startTransition(() => deleteHabit(id))}
          disabled={pending}
          className="flex-1 h-11 rounded-xl bg-destructive text-destructive-foreground font-medium active:scale-[0.99] transition-transform disabled:opacity-60"
        >
          {pending ? "..." : "Confirmer"}
        </button>
      </div>
    </div>
  );
}
