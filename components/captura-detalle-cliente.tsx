"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  agregarAdjuntosACaptura,
  archivarCaptura,
  eliminarCaptura,
  promoverANota,
  promoverATarea,
} from "@/lib/actions/captures";
import type { EstadoCaptura, FilaAdjunto, FilaCaptura } from "@/lib/types";
import { tituloSugeridoDesdeCaptura } from "@/lib/titulo-captura";

type AdjuntoConUrl = FilaAdjunto & { urlFirma: string | null };

type Props = {
  captura: FilaCaptura;
  adjuntos: AdjuntoConUrl[];
  notaRelacionada: { id: string } | null;
  tareaRelacionada: { id: string } | null;
};

function etiquetaEstado(s: EstadoCaptura) {
  if (s === "pending") return "Pendiente";
  if (s === "classified") return "Clasificada";
  return "Archivada";
}

/** Detalle de captura: enlaces, adjuntos, clasificación manual y acciones destructivas con confirmación. */
export function CapturaDetalleCliente({
  captura,
  adjuntos,
  notaRelacionada,
  tareaRelacionada,
}: Props) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);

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
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
          {etiquetaEstado(captura.status)}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Creada {new Date(captura.created_at).toLocaleString("es")}
        </span>
      </div>

      {captura.link_url ? (
        <div>
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Enlace</h2>
          <a
            href={captura.link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 break-all text-violet-600 hover:underline dark:text-violet-400"
          >
            {captura.link_url}
          </a>
        </div>
      ) : null}

      {captura.body ? (
        <div>
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Texto</h2>
          <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
            {captura.body}
          </pre>
        </div>
      ) : null}

      {adjuntos.length > 0 ? (
        <div>
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Archivos</h2>
          <ul className="mt-2 space-y-3">
            {adjuntos.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
              >
                {a.mime_type?.startsWith("image/") && a.urlFirma ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal (Supabase Storage) */}
                    <img
                      src={a.urlFirma}
                      alt={a.original_filename ?? "Adjunto"}
                      className="max-h-40 max-w-full rounded-md object-contain"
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
                      className="text-xs text-violet-600 hover:underline dark:text-violet-400"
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
        </div>
      ) : null}

      {pendiente && (
        <form onSubmit={onMasAdjuntos} className="rounded-xl border border-dashed border-zinc-300 p-4 dark:border-zinc-600">
          <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Añadir archivos</h3>
          <input
            name="archivos"
            type="file"
            multiple
            className="mt-2 block w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white dark:text-zinc-300"
          />
          <button
            type="submit"
            disabled={cargandoAdjuntos}
            className="mt-3 rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {cargandoAdjuntos ? "Subiendo…" : "Subir archivos"}
          </button>
        </form>
      )}

      {clasificada && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          {notaRelacionada ? (
            <p>
              Esta entrada ya es una nota.{" "}
              <Link href={`/notas/${notaRelacionada.id}`} className="font-medium underline">
                Ir a la nota
              </Link>
            </p>
          ) : null}
          {tareaRelacionada ? (
            <p>
              Esta entrada ya es una tarea.{" "}
              <Link href={`/tareas/${tareaRelacionada.id}`} className="font-medium underline">
                Ir a la tarea
              </Link>
            </p>
          ) : null}
          {!notaRelacionada && !tareaRelacionada ? (
            <p>Clasificada (sin enlace a nota/tarea en base de datos).</p>
          ) : null}
        </div>
      )}

      {pendiente && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={onPromoverNota} className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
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
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Crear nota
            </button>
          </form>

          <form onSubmit={onPromoverTarea} className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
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
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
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
