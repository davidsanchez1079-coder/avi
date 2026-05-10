import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { FilaNota } from "@/lib/types";

/** Lista de notas del usuario. */
export default async function NotasPage() {
  const supabase = await createClient();
  const { data: notas, error } = await supabase
    .from("notes")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Notas</h1>
        <p className="mt-4 text-red-600 dark:text-red-400">Error: {error.message}</p>
      </div>
    );
  }

  const lista = (notas ?? []) as FilaNota[];

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Notas</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Ideas y texto que ya clasificaste como nota.</p>

      {lista.length === 0 ? (
        <p className="mt-10 text-center text-zinc-500 dark:text-zinc-400">Aún no hay notas.</p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {lista.map((n) => (
            <li key={n.id}>
              <Link
                href={`/notas/${n.id}`}
                className="block px-4 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/80"
              >
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{n.title || "Sin título"}</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Actualizada {new Date(n.updated_at).toLocaleString("es")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
