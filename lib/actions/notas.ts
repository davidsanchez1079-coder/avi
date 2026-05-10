"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function actualizarNota(
  notaId: string,
  titulo: string,
  cuerpo: string,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("notes")
    .update({
      title: titulo.trim() || "Sin título",
      body: cuerpo,
      updated_at: new Date().toISOString(),
    })
    .eq("id", notaId);
  if (error) return { error: error.message };
  revalidatePath("/notas");
  revalidatePath(`/notas/${notaId}`);
  return {};
}

export async function eliminarNota(notaId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: nota } = await supabase
    .from("notes")
    .select("capture_id")
    .eq("id", notaId)
    .maybeSingle();

  if (nota?.capture_id) {
    await supabase
      .from("captures")
      .update({ status: "pending", updated_at: new Date().toISOString() })
      .eq("id", nota.capture_id);
  }

  const { error } = await supabase.from("notes").delete().eq("id", notaId);
  if (error) return { error: error.message };
  revalidatePath("/notas");
  if (nota?.capture_id) {
    revalidatePath("/bandeja");
    revalidatePath(`/bandeja/${nota.capture_id}`);
  }
  return {};
}
