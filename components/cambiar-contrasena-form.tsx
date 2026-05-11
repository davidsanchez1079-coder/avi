"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import * as React from "react";

export type ModoCambiarContrasena = "cuenta" | "restablecer";

function mensajeAmigable(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("same")) return "La nueva contraseña debe ser distinta de la anterior.";
  if (m.includes("weak") || m.includes("password")) {
    return "Elige una contraseña más segura (más larga o con más variedad de caracteres).";
  }
  return msg;
}

/** Formulario para fijar o cambiar contraseña con sesión activa (cuenta o tras enlace de recuperación). */
export function CambiarContrasenaForm({ modo }: { modo: ModoCambiarContrasena }) {
  const router = useRouter();
  const [nueva, setNueva] = React.useState("");
  const [repite, setRepite] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [ok, setOk] = React.useState<string | null>(null);
  const [cargando, setCargando] = React.useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);
    if (nueva.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (nueva !== repite) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setCargando(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password: nueva });
      if (err) {
        setError(mensajeAmigable(err.message));
        return;
      }
      setNueva("");
      setRepite("");
      if (modo === "restablecer") {
        router.push("/bandeja");
        router.refresh();
        return;
      }
      setOk("Contraseña actualizada correctamente.");
      router.refresh();
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="max-w-md space-y-4">
      <div>
        <label htmlFor="nueva-contrasena" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Nueva contraseña
        </label>
        <input
          id="nueva-contrasena"
          type="password"
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          minLength={6}
        />
      </div>
      <div>
        <label htmlFor="repite-contrasena" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Repetir contraseña
        </label>
        <input
          id="repite-contrasena"
          type="password"
          autoComplete="new-password"
          value={repite}
          onChange={(e) => setRepite(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          minLength={6}
        />
      </div>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400" role="status">
          {ok}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={cargando}
        className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
      >
        {cargando ? "Guardando…" : modo === "restablecer" ? "Guardar contraseña" : "Actualizar contraseña"}
      </button>
    </form>
  );
}
