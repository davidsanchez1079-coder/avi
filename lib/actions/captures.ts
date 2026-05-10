"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";

const BUCKET = "attachments";

function normalizarTexto(v: FormDataEntryValue | null): string | null {
  if (v == null || typeof v !== "string") return null;
  const t = v.trim();
  return t.length ? t : null;
}

/** Crea una captura y sube archivos opcionales. Requiere texto, enlace o al menos un archivo. */
export async function crearCaptura(formData: FormData): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const body = normalizarTexto(formData.get("body"));
  const link_url = normalizarTexto(formData.get("link_url"));
  const archivos = formData.getAll("archivos").filter((x): x is File => x instanceof File && x.size > 0);

  if (!body && !link_url && archivos.length === 0) {
    return { error: "Añade texto, un enlace o al menos un archivo." };
  }

  const { data: captura, error: errIns } = await supabase
    .from("captures")
    .insert({
      user_id: user.id,
      body,
      link_url,
      status: "pending",
    })
    .select("id")
    .single();

  if (errIns || !captura) {
    return { error: errIns?.message ?? "No se pudo guardar la captura." };
  }

  for (const archivo of archivos) {
    const nombreSeguro = archivo.name.replace(/[^\w.\-]+/g, "_");
    const ruta = `${user.id}/${captura.id}/${randomUUID()}_${nombreSeguro}`;
    const buf = Buffer.from(await archivo.arrayBuffer());
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(ruta, buf, {
      contentType: archivo.type || "application/octet-stream",
      upsert: false,
    });
    if (upErr) {
      await supabase.from("captures").delete().eq("id", captura.id);
      return { error: upErr.message };
    }

    const { error: attErr } = await supabase.from("attachments").insert({
      capture_id: captura.id,
      user_id: user.id,
      storage_path: ruta,
      original_filename: archivo.name,
      mime_type: archivo.type || null,
      size_bytes: archivo.size,
    });
    if (attErr) {
      await supabase.storage.from(BUCKET).remove([ruta]);
      await supabase.from("captures").delete().eq("id", captura.id);
      return { error: attErr.message };
    }
  }

  revalidatePath("/bandeja");
  return {};
}

/** Añade más archivos a una captura pendiente (solo inbox). */
export async function agregarAdjuntosACaptura(
  captureId: string,
  formData: FormData,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const { data: captura, error: cErr } = await supabase
    .from("captures")
    .select("id,status")
    .eq("id", captureId)
    .single();
  if (cErr || !captura) return { error: "Captura no encontrada." };
  if (captura.status !== "pending") {
    return { error: "Solo puedes añadir archivos a entradas pendientes." };
  }

  const archivos = formData.getAll("archivos").filter((x): x is File => x instanceof File && x.size > 0);
  if (archivos.length === 0) return { error: "Selecciona al menos un archivo." };

  for (const archivo of archivos) {
    const nombreSeguro = archivo.name.replace(/[^\w.\-]+/g, "_");
    const ruta = `${user.id}/${captureId}/${randomUUID()}_${nombreSeguro}`;
    const buf = Buffer.from(await archivo.arrayBuffer());
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(ruta, buf, {
      contentType: archivo.type || "application/octet-stream",
      upsert: false,
    });
    if (upErr) return { error: upErr.message };

    const { error: attErr } = await supabase.from("attachments").insert({
      capture_id: captureId,
      user_id: user.id,
      storage_path: ruta,
      original_filename: archivo.name,
      mime_type: archivo.type || null,
      size_bytes: archivo.size,
    });
    if (attErr) {
      await supabase.storage.from(BUCKET).remove([ruta]);
      return { error: attErr.message };
    }
  }

  await supabase
    .from("captures")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", captureId);

  revalidatePath("/bandeja");
  revalidatePath(`/bandeja/${captureId}`);
  return {};
}

export async function archivarCaptura(captureId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("captures")
    .update({ status: "archived", updated_at: new Date().toISOString() })
    .eq("id", captureId);
  if (error) return { error: error.message };
  revalidatePath("/bandeja");
  revalidatePath(`/bandeja/${captureId}`);
  return {};
}

/** Elimina adjuntos en Storage, filas y la captura. */
export async function eliminarCaptura(captureId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const { data: adjuntos } = await supabase
    .from("attachments")
    .select("storage_path")
    .eq("capture_id", captureId);

  const rutas = (adjuntos ?? []).map((a) => a.storage_path).filter(Boolean);
  if (rutas.length) {
    await supabase.storage.from(BUCKET).remove(rutas);
  }

  await supabase.from("notes").delete().eq("capture_id", captureId);
  await supabase.from("tasks").delete().eq("capture_id", captureId);

  const { error } = await supabase.from("captures").delete().eq("id", captureId);
  if (error) return { error: error.message };
  revalidatePath("/bandeja");
  return {};
}

export async function promoverANota(
  captureId: string,
  titulo: string,
  cuerpo: string,
): Promise<{ error?: string; notaId?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const { data: existente } = await supabase
    .from("notes")
    .select("id")
    .eq("capture_id", captureId)
    .maybeSingle();
  if (existente) return { error: "Esta captura ya tiene una nota." };

  const { data: tareaDup } = await supabase
    .from("tasks")
    .select("id")
    .eq("capture_id", captureId)
    .maybeSingle();
  if (tareaDup) return { error: "Esta captura ya fue convertida en tarea." };

  const { data: nota, error: nErr } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      title: titulo.trim() || "Sin título",
      body: cuerpo,
      capture_id: captureId,
    })
    .select("id")
    .single();

  if (nErr || !nota) return { error: nErr?.message ?? "No se creó la nota." };

  await supabase
    .from("captures")
    .update({ status: "classified", updated_at: new Date().toISOString() })
    .eq("id", captureId);

  revalidatePath("/bandeja");
  revalidatePath(`/bandeja/${captureId}`);
  revalidatePath("/notas");
  return { notaId: nota.id };
}

export async function promoverATarea(
  captureId: string,
  titulo: string,
  cuerpo: string,
  dueAtIso: string | null,
): Promise<{ error?: string; tareaId?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const { data: existente } = await supabase
    .from("tasks")
    .select("id")
    .eq("capture_id", captureId)
    .maybeSingle();
  if (existente) return { error: "Esta captura ya tiene una tarea." };

  const { data: notaDup } = await supabase
    .from("notes")
    .select("id")
    .eq("capture_id", captureId)
    .maybeSingle();
  if (notaDup) return { error: "Esta captura ya fue convertida en nota." };

  const { data: tarea, error: tErr } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      title: titulo.trim() || "Sin título",
      body: cuerpo,
      status: "todo",
      due_at: dueAtIso,
      capture_id: captureId,
    })
    .select("id")
    .single();

  if (tErr || !tarea) return { error: tErr?.message ?? "No se creó la tarea." };

  await supabase
    .from("captures")
    .update({ status: "classified", updated_at: new Date().toISOString() })
    .eq("id", captureId);

  revalidatePath("/bandeja");
  revalidatePath(`/bandeja/${captureId}`);
  revalidatePath("/tareas");
  return { tareaId: tarea.id };
}
