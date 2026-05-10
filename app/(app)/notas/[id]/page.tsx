import Link from "next/link";
import { notFound } from "next/navigation";
import { NotaEditorCliente } from "@/components/nota-editor-cliente";
import { createClient } from "@/lib/supabase/server";
import type { FilaNota } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default async function NotaDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: nota, error } = await supabase.from("notes").select("*").eq("id", id).single();
  if (error || !nota) notFound();

  return (
    <div>
      <Link href="/notas" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Todas las notas
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Editar nota</h1>
      <div className="mt-8">
        <NotaEditorCliente nota={nota as FilaNota} />
      </div>
    </div>
  );
}
