import Link from "next/link";
import { notFound } from "next/navigation";
import { CapturaDetalleCliente } from "@/components/captura-detalle-cliente";
import { createClient } from "@/lib/supabase/server";
import { urlFirmaDescarga } from "@/lib/supabase/storage";
import type { FilaAdjunto, FilaCaptura } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

/** Detalle de una captura con adjuntos firmados y clasificación manual. */
export default async function CapturaDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: captura, error: e1 } = await supabase.from("captures").select("*").eq("id", id).single();
  if (e1 || !captura) notFound();

  const c = captura as FilaCaptura;

  const { data: adjuntosRaw } = await supabase.from("attachments").select("*").eq("capture_id", id);
  const adjuntos = (adjuntosRaw ?? []) as FilaAdjunto[];

  const adjuntosConUrl = await Promise.all(
    adjuntos.map(async (a) => ({
      ...a,
      urlFirma: await urlFirmaDescarga(supabase, a.storage_path),
    })),
  );

  const { data: notaRel } = await supabase.from("notes").select("id").eq("capture_id", id).maybeSingle();
  const { data: tareaRel } = await supabase.from("tasks").select("id").eq("capture_id", id).maybeSingle();

  return (
    <div>
      <Link href="/bandeja" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Volver a la bandeja
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Detalle de entrada</h1>
      <div className="mt-8">
        <CapturaDetalleCliente
          captura={c}
          adjuntos={adjuntosConUrl}
          notaRelacionada={notaRel ? { id: notaRel.id } : null}
          tareaRelacionada={tareaRel ? { id: tareaRel.id } : null}
        />
      </div>
    </div>
  );
}
