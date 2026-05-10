"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { AdjuntosFormFields } from "@/components/adjuntos-form-fields";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EstadoCapturaBadges, type PromocionCaptura } from "@/components/estado-captura-badges";
import {
  agregarAdjuntosACaptura,
  archivarCaptura,
  eliminarCaptura,
  promoverANota,
  promoverATarea,
} from "@/lib/actions/captures";
import type { FilaAdjunto, FilaCaptura } from "@/lib/types";
import { tituloSugeridoDesdeCaptura } from "@/lib/titulo-captura";

type AdjuntoConUrl = FilaAdjunto & { urlFirma: string | null };

type Props = {
  captura: FilaCaptura;
  adjuntos: AdjuntoConUrl[];
  notaRelacionada: { id: string } | null;
  tareaRelacionada: { id: string } | null;
};

/** Detalle de captura: enlaces, adjuntos, clasificación manual y acciones destructivas con confirmación. */
export function CapturaDetalleCliente({
  captura,
  adjuntos,
  notaRelacionada,
  tareaRelacionada,
}: Props) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);

  const promocion: PromocionCaptura | null = notaRelacionada
    ? { tipo: "nota", id: notaRelacionada.id }
    : tareaRelacionada
      ? { tipo: "tarea", id: tareaRelacionada.id }
      : null;

  const tituloInicial = tituloSugeridoDesdeCaptura(captura.body, captura.link_url);
  const cuerpoInicial = captura.body ?? "";

  const [tituloNota, setTituloNota] = React.useState(tituloInicial);
  const [cuerpoNota, setCuerpoNota] = React.useState(cuerpoInicial);
  const [tituloTarea, setTituloTarea] = React.useState(tituloInicial);
  const [cuerpoTarea, setCuerpoTarea] = React.useState(cuerpoInicial);
  const [dueLocal, setDueLocal] = React.useState("");

  const [confirmarEliminar, setConfirmarEliminar] = React.useState(false);
  const [cargandoAdjuntos, setCargandoAdjuntos] = React.useState(false);

  const pendiente = captura.status === "pending";
  const clasificada = captura.status === "classified";

  async function onArchivar() {
    setError(null);
    const r = await archivarCaptura(captura.id);
    if (r.error) setError(r.error);
    else router.refresh();
  }

  async function onEliminar() {
    setError(null);
    const r = await eliminarCaptura(captura.id);
    if (r.error) {
      setError(r.error);
      return;
    }
    router.push("/bandeja");
    router.refresh();
  }

  async function onPromoverNota(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const r = await promoverANota(captura.id, tituloNota, cuerpoNota);
    if (r.error) setError(r.error);
    else if (r.notaId) {
      router.push(`/notas/${r.notaId}`);
      router.refresh();
    }
  }

  async function onPromoverTarea(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const dueIso = dueLocal ? new Date(dueLocal).toISOString() : null;
    const r = await promoverATarea(captura.id, tituloTarea, cuerpoTarea, dueIso);
    if (r.error) setError(r.error);
    else if (r.tareaId) {
      router.push(`/tareas/${r.tareaId}`);
      router.refresh();
    }
  }

  async function onMasAdjuntos(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCargandoAdjuntos(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await agregarAdjuntosACaptura(captura.id, fd);
      if (r.error) setError(r.error);
      else {
        e.currentTarget.reset();
        router.refresh();
      }
    } finally {
      setCargandoAdjuntos(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <EstadoCapturaBadges status={captura.status} promocion={promocion} />
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Creada {new Date(captura.created_at).toLocaleString("es")}
        </span>
      </div>

      {captura.link_url ? (
        <section className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Enlace
          </h2>
          <a
            href={captura.link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block break-all text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
          >
            {captura.link_url}
          </a>
        </section>
      ) : null}

      {captura.body ? (
        <section className="rounded-2xl border border-zinc-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Texto
          </h2>
          <pre className="mt-3 max-h-[min(24rem,50vh)] overflow-auto whitespace-pre-wrap text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
            {captura.body}
          </pre>
        </section>
      ) : null}

      {adjuntos.length > 0 ? (
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Archivos
          </h2>
          <ul className="mt-3 space-y-3">
            {adjuntos.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-700 dark:bg-zinc-900/40"
              >
                {a.mime_type?.startsWith("image/") && a.urlFirma ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal (Supabase Storage) */}
                    <img
                      src={a.urlFirma}
                      alt={a.original_filename ?? "Adjunto"}
                      className="max-h-44 max-w-full rounded-lg object-contain shadow-sm"
                    />
                  </>
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {a.original_filename ?? "Archivo"}
                  </p>
                  {a.urlFirma ? (
                    <a
                      href={a.urlFirma}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
                    >
                      Abrir o descargar
                    </a>
                  ) : (
                    <p className="text-xs text-red-600">No se pudo generar enlace de descarga.</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {pendiente && (
        <form
          onSubmit={onMasAdjuntos}
          className="space-y-4 rounded-2xl border border-dashed border-violet-200/80 bg-violet-50/30 p-4 dark:border-violet-900/40 dark:bg-violet-950/20"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Añadir archivos</h3>
          <AdjuntosFormFields idPrefix={`captura-${captura.id}`} disabled={cargandoAdjuntos} />
          <button
            type="submit"
            disabled={cargandoAdjuntos}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {cargandoAdjuntos ? "Subiendo…" : "Subir archivos"}
          </button>
        </form>
      )}

      {clasificada && (
        <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/80 p-4 text-sm text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/35 dark:text-emerald-100">
          {notaRelacionada ? (
            <p>
              Esta entrada está vinculada a una nota.{" "}
              <Link href={`/notas/${notaRelacionada.id}`} className="font-semibold underline underline-offset-2">
                Ir a la nota
              </Link>
            </p>
          ) : null}
          {tareaRelacionada ? (
            <p>
              Esta entrada está vinculada a una tarea.{" "}
              <Link href={`/tareas/${tareaRelacionada.id}`} className="font-semibold underline underline-offset-2">
                Ir a la tarea
              </Link>
            </p>
          ) : null}
          {!notaRelacionada && !tareaRelacionada ? (
            <p>Clasificada (sin enlace a nota o tarea en la base de datos).</p>
          ) : null}
        </div>
      )}

      {pendiente && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={onPromoverNota}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/60"
          >
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">Convertir en nota</h3>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Título</label>
              <input
                value={tituloNota}
                onChange={(e) => setTituloNota(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Contenido</label>
              <textarea
                value={cuerpoNota}
                onChange={(e) => setCuerpoNota(e.target.value)}
                rows={5}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
            >
              Crear nota
            </button>
          </form>

          <form
            onSubmit={onPromoverTarea}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/60"
          >
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">Convertir en tarea</h3>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Título</label>
              <input
                value={tituloTarea}
                onChange={(e) => setTituloTarea(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Descripción</label>
              <textarea
                value={cuerpoTarea}
                onChange={(e) => setCuerpoTarea(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Fecha límite (opcional)</label>
              <input
                type="datetime-local"
                value={dueLocal}
                onChange={(e) => setDueLocal(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
            >
              Crear tarea
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        {captura.status !== "archived" ? (
          <button
            type="button"
            onClick={onArchivar}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Archivar
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => setConfirmarEliminar(true)}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          Eliminar entrada
        </button>
      </div>

      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        abierto={confirmarEliminar}
        titulo="¿Eliminar esta entrada?"
        descripcion="Se borrará la captura, sus archivos en la nube y los metadatos. Esta acción no se puede deshacer."
        etiquetaConfirmar="Eliminar"
        onCancelar={() => setConfirmarEliminar(false)}
        onConfirmar={async () => {
          await onEliminar();
          setConfirmarEliminar(false);
        }}
      />
    </div>
  );
}
