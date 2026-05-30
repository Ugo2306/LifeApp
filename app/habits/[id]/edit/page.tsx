import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getHabit } from "@/lib/habits/queries";
import { HabitForm } from "@/components/habit-form";
import { updateHabit, type FormState } from "../../actions";

export default async function EditHabitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const habit = await getHabit(id);
  if (!habit) notFound();

  const action = updateHabit.bind(null, id) as (
    prev: FormState,
    fd: FormData,
  ) => Promise<FormState>;

  return (
    <main className="px-4 py-4 space-y-4">
      <header className="flex items-center gap-2">
        <Link
          href={`/habits/${id}`}
          aria-label="Retour"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full active:scale-95 transition-transform -ml-2"
        >
          <ChevronLeft size={22} />
        </Link>
        <h1 className="text-xl font-semibold">Modifier</h1>
      </header>
      <HabitForm action={action} initial={habit} submitLabel="Enregistrer" />
    </main>
  );
}
