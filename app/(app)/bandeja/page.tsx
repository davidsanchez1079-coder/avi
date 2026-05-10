import Link from "next/link";
import { EstadoCapturaBadges, type PromocionCaptura } from "@/components/estado-captura-badges";
import { createClient } from "@/lib/supabase/server";
import type { FilaCaptura } from "@/lib/types";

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
  const ids = lista.map((c) => c.id);

  const promocionPorCaptura = new Map<string, PromocionCaptura>();
  if (ids.length > 0) {
    const [notasRes, tareasRes] = await Promise.all([
      supabase.from("notes").select("id,capture_id").in("capture_id", ids),
      supabase.from("tasks").select("id,capture_id").in("capture_id", ids),
    ]);
    for (const n of notasRes.data ?? []) {
      if (n.capture_id) promocionPorCaptura.set(n.capture_id, { tipo: "nota", id: n.id });
    }
    for (const t of tareasRes.data ?? []) {
      if (t.capture_id && !promocionPorCaptura.has(t.capture_id)) {
        promocionPorCaptura.set(t.capture_id, { tipo: "tarea", id: t.id });
      }
    }
  }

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
          className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
        >
          Nueva entrada
        </Link>
      </div>

      {lista.length === 0 ? (
        <p className="mt-10 text-center text-zinc-500 dark:text-zinc-400">
          No hay entradas todavía. Crea la primera con «Nueva entrada».
        </p>
      ) : (
        <ul className="mt-8 grid gap-3 sm:grid-cols-1">
          {lista.map((c) => (
            <li key={c.id}>
              <Link
                href={`/bandeja/${c.id}`}
                className="block rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm transition hover:border-violet-200/80 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-violet-900/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <EstadoCapturaBadges
                    status={c.status}
                    promocion={promocionPorCaptura.get(c.id) ?? null}
                    compact
                  />
                  <time
                    dateTime={c.created_at}
                    className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400"
                  >
                    {new Date(c.created_at).toLocaleString("es")}
                  </time>
                </div>
                <p className="mt-3 text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                  {vistaPrevia(c)}
                </p>
                <p className="mt-2 text-xs font-medium text-violet-600 dark:text-violet-400">Ver detalle →</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
