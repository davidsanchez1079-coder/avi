"use client";

import * as React from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  etiquetaConfirmar?: string;
  onCancelar: () => void;
  onConfirmar: () => void | Promise<void>;
  /** Si true, el botón de confirmar usa estilo destructivo (rojo). */
  destructivo?: boolean;
};

/**
 * Diálogo modal simple para confirmar borrados u otras acciones irreversibles.
 * Sin dependencias extra (solo HTML + estado).
 */
export function ConfirmDialog({
  abierto,
  titulo,
  descripcion,
  etiquetaConfirmar = "Eliminar",
  onCancelar,
  onConfirmar,
  destructivo = true,
}: Props) {
  const [cargando, setCargando] = React.useState(false);

  if (!abierto) return null;

  async function manejarConfirmar() {
    setCargando(true);
    try {
      await onConfirmar();
    } finally {
      setCargando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={onCancelar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {titulo}
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{descripcion}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancelar}
            disabled={cargando}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={manejarConfirmar}
            disabled={cargando}
            className={
              destructivo
                ? "rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                : "rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            }
          >
            {cargando ? "…" : etiquetaConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
