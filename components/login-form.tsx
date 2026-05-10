"use client";

import { createClient } from "@/lib/supabase/client";
import * as React from "react";

/** Formulario de acceso con enlace mágico por correo (Supabase Auth). */
export function LoginForm({ errorParam }: { errorParam?: string }) {
  const [email, setEmail] = React.useState("");
  const [mensaje, setMensaje] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(
    errorParam === "auth" ? "El enlace expiró o no es válido. Solicita uno nuevo." : null,
  );
  const [cargando, setCargando] = React.useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMensaje(null);
    setCargando(true);
    try {
      // Valor real del input en el submit (autofill a veces no dispara onChange y el estado queda vacío).
      const desdeFormulario = (new FormData(e.currentTarget).get("email") as string) ?? "";
      const correo = desdeFormulario.trim() || email.trim();
      if (!correo) {
        setError("Introduce un correo electrónico.");
        return;
      }

      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error: err } = await supabase.auth.signInWithOtp({
        email: correo,
        options: { emailRedirectTo: `${origin}/auth/callback` },
      });
      if (err) {
        setError(err.message);
        return;
      }
      setMensaje("Listo. Revisa tu correo y abre el enlace para entrar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex w-full max-w-sm flex-col gap-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          placeholder="tu@correo.com"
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
      <button
        type="submit"
        disabled={cargando}
        className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-violet-700 disabled:opacity-50"
      >
        {cargando ? "Enviando…" : "Enviar enlace mágico"}
      </button>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        No usamos contraseña en Fase 1: te llega un enlace seguro para iniciar sesión.
      </p>
    </form>
  );
}
