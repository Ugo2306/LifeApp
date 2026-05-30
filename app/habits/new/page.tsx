import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { HabitForm } from "@/components/habit-form";
import { createHabit } from "../actions";

export default function NewHabitPage() {
  return (
    <main className="px-4 py-4 space-y-4">
      <header className="flex items-center gap-2">
        <Link
          href="/habits"
          aria-label="Retour"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full active:scale-95 transition-transform -ml-2"
        >
          <ChevronLeft size={22} />
        </Link>
        <h1 className="text-xl font-semibold">Nouvelle habitude</h1>
      </header>
      <HabitForm action={createHabit} submitLabel="Créer" />
    </main>
  );
}
