"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function actualizarTarea(
  tareaId: string,
  titulo: string,
  cuerpo: string,
  dueAtIso: string | null,
  estado: "todo" | "done",
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      title: titulo.trim() || "Sin título",
      body: cuerpo,
      due_at: dueAtIso,
      status: estado,
      updated_at: new Date().toISOString(),
    })
    .eq("id", tareaId);
  if (error) return { error: error.message };
  revalidatePath("/tareas");
  revalidatePath(`/tareas/${tareaId}`);
  return {};
}

export async function eliminarTarea(tareaId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: tarea } = await supabase
    .from("tasks")
    .select("capture_id")
    .eq("id", tareaId)
    .maybeSingle();

  if (tarea?.capture_id) {
    await supabase
      .from("captures")
      .update({ status: "pending", updated_at: new Date().toISOString() })
      .eq("id", tarea.capture_id);
  }

  const { error } = await supabase.from("tasks").delete().eq("id", tareaId);
  if (error) return { error: error.message };
  revalidatePath("/tareas");
  if (tarea?.capture_id) {
    revalidatePath("/bandeja");
    revalidatePath(`/bandeja/${tarea.capture_id}`);
  }
  return {};
}
