import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { EstadoCaptura, FilaCaptura } from "@/lib/types";

function etiquetaEstado(s: EstadoCaptura) {
  if (s === "pending") return "Pendiente";
  if (s === "classified") return "Clasificada";
  return "Archivada";
}

function vistaPrevia(c: FilaCaptura) {
  if (c.body?.trim()) return c.body.trim().split("\n")[0].slice(0, 120);
  if (c.link_url?.trim()) return c.link_url.trim().slice(0, 120);
  return "Solo archivos";
}

/** Lista de la bandeja de captura ordenada por fecha. */
export default async function BandejaPage() {
  const supabase = await createClient();
  const { data: capturas, error } = await supabase
    .from("captures")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Bandeja</h1>
        <p className="mt-4 text-red-600 dark:text-red-400">
          Error al cargar datos: {error.message}. ¿Ejecutaste el SQL en Supabase y configuraste{" "}
          <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-800">.env.local</code>?
        </p>
      </div>
    );
  }

  const lista = (capturas ?? []) as FilaCaptura[];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Bandeja de captura</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Todo entra aquí primero. Clasifica en nota o tarea cuando puedas.
          </p>
        </div>
        <Link
          href="/bandeja/nueva"
          className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-violet-700"
        >
          Nueva entrada
        </Link>
      </div>

      {lista.length === 0 ? (
        <p className="mt-10 text-center text-zinc-500 dark:text-zinc-400">
          No hay entradas todavía. Crea la primera con «Nueva entrada».
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {lista.map((c) => (
            <li key={c.id}>
              <Link
                href={`/bandeja/${c.id}`}
                className="block px-4 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/80"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    {etiquetaEstado(c.status)}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {new Date(c.created_at).toLocaleString("es")}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">{vistaPrevia(c)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
