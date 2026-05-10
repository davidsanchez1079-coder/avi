"use client";

import { AdjuntosFormFields } from "@/components/adjuntos-form-fields";
import { crearCaptura } from "@/lib/actions/captures";
import { useRouter } from "next/navigation";
import * as React from "react";

/** Formulario para crear una entrada en la bandeja (texto, enlace y archivos). */
export function NuevaCapturaForm() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [cargando, setCargando] = React.useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const fd = new FormData(e.currentTarget);
      const res = await crearCaptura(fd);
      if (res.error) {
        setError(res.error);
        return;
      }
      router.push("/bandeja");
      router.refresh();
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex max-w-2xl flex-col gap-6" encType="multipart/form-data">
      <div>
        <label htmlFor="body" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Texto (opcional si hay enlace o archivos)
        </label>
        <textarea
          id="body"
          name="body"
          rows={6}
          className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          placeholder="Escribe o pega aquí…"
        />
      </div>
      <div>
        <label htmlFor="link_url" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Enlace (opcional)
        </label>
        <input
          id="link_url"
          name="link_url"
          type="url"
          className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          placeholder="https://…"
        />
      </div>
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 p-4 dark:border-zinc-600 dark:bg-zinc-900/40">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Adjuntos</h2>
        <div className="mt-3">
          <AdjuntosFormFields idPrefix="nueva-captura" disabled={cargando} />
        </div>
      </div>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={cargando}
          className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
        >
          {cargando ? "Guardando…" : "Guardar en bandeja"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
