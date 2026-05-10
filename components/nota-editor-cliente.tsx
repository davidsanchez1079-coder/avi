"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { actualizarNota, eliminarNota } from "@/lib/actions/notas";
import type { FilaNota } from "@/lib/types";

type Props = { nota: FilaNota };

/** Edición de nota con guardado y eliminación confirmada. */
export function NotaEditorCliente({ nota }: Props) {
  const router = useRouter();
  const [titulo, setTitulo] = React.useState(nota.title);
  const [cuerpo, setCuerpo] = React.useState(nota.body);
  const [error, setError] = React.useState<string | null>(null);
  const [mensaje, setMensaje] = React.useState<string | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = React.useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMensaje(null);
    setCargando(true);
    try {
      const r = await actualizarNota(nota.id, titulo, cuerpo);
      if (r.error) setError(r.error);
      else {
        setMensaje("Guardado.");
        router.refresh();
      }
    } finally {
      setCargando(false);
    }
  }

  async function onEliminar() {
    setError(null);
    const r = await eliminarNota(nota.id);
    if (r.error) {
      setError(r.error);
      return;
    }
    router.push("/notas");
    router.refresh();
  }

  return (
    <form onSubmit={guardar} className="mx-auto flex max-w-3xl flex-col gap-4">
      {nota.capture_id ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Origen:{" "}
          <Link href={`/bandeja/${nota.capture_id}`} className="text-violet-600 underline dark:text-violet-400">
            Ver captura original
          </Link>
        </p>
      ) : null}
      <div>
        <label htmlFor="titulo" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Título
        </label>
        <input
          id="titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="cuerpo" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Contenido
        </label>
        <textarea
          id="cuerpo"
          value={cuerpo}
          onChange={(e) => setCuerpo(e.target.value)}
          rows={14}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      {mensaje ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400" role="status">
          {mensaje}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={cargando}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {cargando ? "Guardando…" : "Guardar"}
        </button>
        <button
          type="button"
          onClick={() => setConfirmarEliminar(true)}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          Eliminar nota
        </button>
        <button
          type="button"
          onClick={() => router.push("/notas")}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 dark:border-zinc-600 dark:text-zinc-100"
        >
          Volver
        </button>
      </div>

      <ConfirmDialog
        abierto={confirmarEliminar}
        titulo="¿Eliminar esta nota?"
        descripcion="Se borrará la nota. Si venía de la bandeja, la entrada volverá a estado pendiente. Esta acción no se puede deshacer."
        onCancelar={() => setConfirmarEliminar(false)}
        onConfirmar={async () => {
          await onEliminar();
          setConfirmarEliminar(false);
        }}
      />
    </form>
  );
}
