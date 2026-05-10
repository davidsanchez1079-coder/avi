import Link from "next/link";
import { notFound } from "next/navigation";
import { TareaEditorCliente } from "@/components/tarea-editor-cliente";
import { createClient } from "@/lib/supabase/server";
import type { FilaTarea } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default async function TareaDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: tarea, error } = await supabase.from("tasks").select("*").eq("id", id).single();
  if (error || !tarea) notFound();

  return (
    <div>
      <Link href="/tareas" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Todas las tareas
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Editar tarea</h1>
      <div className="mt-8">
        <TareaEditorCliente tarea={tarea as FilaTarea} />
      </div>
    </div>
  );
}
