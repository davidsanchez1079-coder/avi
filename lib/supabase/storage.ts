import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "attachments";

/** URL firmada temporal para ver o descargar un archivo privado en Storage. */
export async function urlFirmaDescarga(
  supabase: SupabaseClient,
  storagePath: string,
  segundosValidos = 3600,
): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, segundosValidos);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
