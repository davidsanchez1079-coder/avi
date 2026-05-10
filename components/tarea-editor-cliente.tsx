"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { actualizarTarea, eliminarTarea } from "@/lib/actions/tareas";
import type { EstadoTarea, FilaTarea } from "@/lib/types";

type Props = { tarea: FilaTarea };

function aInputDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const h = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${y}-${m}-${day}T${h}:${min}`;
}

/** Edición de tarea, cambio de estado y eliminación confirmada. */
export function TareaEditorCliente({ tarea }: Props) {
  const router = useRouter();
  const [titulo, setTitulo] = React.useState(tarea.title);
  const [cuerpo, setCuerpo] = React.useState(tarea.body);
  const [dueLocal, setDueLocal] = React.useState(aInputDatetimeLocal(tarea.due_at));
  const [estado, setEstado] = React.useState<EstadoTarea>(tarea.status);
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
      const dueIso = dueLocal ? new Date(dueLocal).toISOString() : null;
      const r = await actualizarTarea(tarea.id, titulo, cuerpo, dueIso, estado);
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
    const r = await eliminarTarea(tarea.id);
    if (r.error) {
      setError(r.error);
      return;
    }
    router.push("/tareas");
    router.refresh();
  }

  return (
    <form onSubmit={guardar} className="mx-auto flex max-w-3xl flex-col gap-4">
      {tarea.capture_id ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Origen:{" "}
          <Link href={`/bandeja/${tarea.capture_id}`} className="text-violet-600 underline dark:text-violet-400">
            Ver captura original
          </Link>
        </p>
      ) : null}
      <div>
        <label htmlFor="titulo-t" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Título
        </label>
        <input
          id="titulo-t"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="cuerpo-t" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Descripción
        </label>
        <textarea
          id="cuerpo-t"
          value={cuerpo}
          onChange={(e) => setCuerpo(e.target.value)}
          rows={8}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
      <div>
        <label htmlFor="due-t" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Fecha límite (opcional)
        </label>
        <input
          id="due-t"
          type="datetime-local"
          value={dueLocal}
          onChange={(e) => setDueLocal(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          id="hecha"
          type="checkbox"
          checked={estado === "done"}
          onChange={(e) => setEstado(e.target.checked ? "done" : "todo")}
          className="h-4 w-4 rounded border-zinc-300"
        />
        <label htmlFor="hecha" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Tarea hecha
        </label>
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
          Eliminar tarea
        </button>
        <button
          type="button"
          onClick={() => router.push("/tareas")}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 dark:border-zinc-600 dark:text-zinc-100"
        >
          Volver
        </button>
      </div>

      <ConfirmDialog
        abierto={confirmarEliminar}
        titulo="¿Eliminar esta tarea?"
        descripcion="Se borrará la tarea. Si venía de la bandeja, la entrada volverá a estado pendiente. Esta acción no se puede deshacer."
        onCancelar={() => setConfirmarEliminar(false)}
        onConfirmar={async () => {
          await onEliminar();
          setConfirmarEliminar(false);
        }}
      />
    </form>
  );
}
