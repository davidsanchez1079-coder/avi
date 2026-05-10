import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { FilaTarea } from "@/lib/types";

/** Lista de tareas con indicador de estado y fecha límite. */
export default async function TareasPage() {
  const supabase = await createClient();
  const { data: tareas, error } = await supabase
    .from("tasks")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Tareas</h1>
        <p className="mt-4 text-red-600 dark:text-red-400">Error: {error.message}</p>
      </div>
    );
  }

  const lista = (tareas ?? []) as FilaTarea[];

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Tareas</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Pendientes y hechas, con fecha límite opcional.</p>

      {lista.length === 0 ? (
        <p className="mt-10 text-center text-zinc-500 dark:text-zinc-400">Aún no hay tareas.</p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {lista.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tareas/${t.id}`}
                className="block px-4 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/80"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      t.status === "done"
                        ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                        : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"
                    }
                  >
                    {t.status === "done" ? "Hecha" : "Pendiente"}
                  </span>
                  {t.due_at ? (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      Límite: {new Date(t.due_at).toLocaleString("es")}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 font-medium text-zinc-900 dark:text-zinc-100">{t.title}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
