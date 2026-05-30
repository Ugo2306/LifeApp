"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";
import type { FrequencyType } from "@/lib/types";

function parseHabitForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "✅").trim() || "✅";
  const color = String(formData.get("color") ?? "#10b981");
  const frequency_type = (formData.get("frequency_type") ?? "daily") as FrequencyType;
  const reminder_time_raw = String(formData.get("reminder_time") ?? "").trim();
  const reminder_time = reminder_time_raw === "" ? null : reminder_time_raw;
  const target_per_week = Number(formData.get("target_per_week") ?? 7);

  const frequency_days: number[] = [];
  for (let d = 0; d <= 6; d++) {
    if (formData.get(`day_${d}`) === "on") frequency_days.push(d);
  }

  return {
    name,
    emoji,
    color,
    frequency_type,
    frequency_days: frequency_type === "custom" ? frequency_days : [],
    target_per_week: frequency_type === "weekly" ? target_per_week : 7,
    reminder_time,
  };
}

export type FormState = { error?: string };

export async function createHabit(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non authentifié." };

  const payload = parseHabitForm(formData);
  if (!payload.name) return { error: "Le nom est requis." };

  const { error } = await supabase
    .from("habits")
    .insert({ ...payload, user_id: user.id });

  if (error) return { error: error.message };

  revalidatePath("/habits");
  redirect("/habits");
}

export async function updateHabit(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const payload = parseHabitForm(formData);
  if (!payload.name) return { error: "Le nom est requis." };

  const { error } = await supabase.from("habits").update(payload).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/habits");
  revalidatePath(`/habits/${id}`);
  redirect(`/habits/${id}`);
}

export async function deleteHabit(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("habits")
    .update({ archived: true })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/habits");
  redirect("/habits");
}

export async function toggleHabitToday(habitId: string, currentlyCompleted: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié.");

  const date = todayISO();

  if (currentlyCompleted) {
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .eq("habit_id", habitId)
      .eq("date", date);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("habit_logs").upsert(
      {
        habit_id: habitId,
        user_id: user.id,
        date,
        completed: true,
      },
      { onConflict: "habit_id,date" },
    );
    if (error) throw new Error(error.message);
  }

  revalidatePath("/habits");
  revalidatePath(`/habits/${habitId}`);
}
