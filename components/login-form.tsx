"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import * as React from "react";

function mapAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (
    m.includes("invalid login credentials") ||
    m.includes("invalid_credentials") ||
    m.includes("invalid grant")
  ) {
    return "Correo o contraseña incorrectos.";
  }
  if (m.includes("email not confirmed")) {
    return "Confirma tu correo antes de entrar (revisa la bandeja de entrada).";
  }
  return msg;
}

/** Acceso principal con correo y contraseña; enlace mágico y recuperación como respaldo. */
export function LoginForm({ errorParam }: { errorParam?: string }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(
    errorParam === "auth"
      ? "El enlace expiró o no es válido. Prueba de nuevo, usa correo y contraseña o pide un enlace nuevo."
      : null,
  );
  const [mensajeOtp, setMensajeOtp] = React.useState<string | null>(null);
  const [mensajeRecuperacion, setMensajeRecuperacion] = React.useState<string | null>(null);
  const [cargando, setCargando] = React.useState(false);
  const [cargandoOtp, setCargandoOtp] = React.useState(false);
  const [cargandoRecuperacion, setCargandoRecuperacion] = React.useState(false);
  const [mostrarRecuperar, setMostrarRecuperar] = React.useState(false);
  const [mostrarMagic, setMostrarMagic] = React.useState(false);

  async function onEntrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMensajeOtp(null);
    setMensajeRecuperacion(null);
    setCargando(true);
    try {
      const fd = new FormData(e.currentTarget);
      const correo = ((fd.get("email") as string) ?? "").trim() || email.trim();
      const pass = (fd.get("password") as string) ?? "";
      if (!correo) {
        setError("Introduce tu correo electrónico.");
        return;
      }
      if (!pass) {
        setError("Introduce tu contraseña.");
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithPassword({
        email: correo,
        password: pass,
      });
      if (err) {
        setError(mapAuthError(err.message));
        return;
      }
      router.push("/bandeja");
      router.refresh();
    } finally {
      setCargando(false);
    }
  }

  async function onMagicLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMensajeOtp(null);
    setMensajeRecuperacion(null);
    setCargandoOtp(true);
    try {
      const fd = new FormData(e.currentTarget);
      const correo = ((fd.get("email_magic") as string) ?? "").trim();
      if (!correo) {
        setError("Introduce tu correo para enviar el enlace.");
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
      setMensajeOtp("Listo. Revisa tu correo y abre el enlace para entrar.");
    } finally {
      setCargandoOtp(false);
    }
  }

  async function onRecuperar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMensajeOtp(null);
    setMensajeRecuperacion(null);
    setCargandoRecuperacion(true);
    try {
      const fd = new FormData(e.currentTarget);
      const correo = ((fd.get("email_reset") as string) ?? "").trim();
      if (!correo) {
        setError("Introduce el correo de tu cuenta.");
        return;
      }
      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error: err } = await supabase.auth.resetPasswordForEmail(correo, {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/cuenta/restablecer")}`,
      });
      if (err) {
        setError(err.message);
        return;
      }
      setMensajeRecuperacion(
        "Si ese correo tiene cuenta en AVI, recibirás un enlace para elegir una contraseña nueva.",
      );
    } finally {
      setCargandoRecuperacion(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <form onSubmit={onEntrar} className="flex flex-col gap-4">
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
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:ring-2 focus:ring-violet-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            placeholder="••••••••"
          />
        </div>
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={cargando}
          className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
        >
          {cargando ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-700">
        <button
          type="button"
          onClick={() => {
            setMostrarRecuperar((v) => !v);
            setMostrarMagic(false);
            setError(null);
            setMensajeOtp(null);
            setMensajeRecuperacion(null);
          }}
          className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          {mostrarRecuperar ? "Ocultar recuperación de contraseña" : "¿Olvidaste tu contraseña?"}
        </button>
        {mostrarRecuperar ? (
          <form onSubmit={onRecuperar} className="mt-3 flex flex-col gap-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Te enviaremos un enlace para definir una contraseña nueva.
            </p>
            <input
              name="email_reset"
              type="email"
              autoComplete="email"
              required
              placeholder="tu@correo.com"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={cargandoRecuperacion}
              className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 hover:bg-violet-100 disabled:opacity-50 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-100"
            >
              {cargandoRecuperacion ? "Enviando…" : "Enviar enlace de recuperación"}
            </button>
            {mensajeRecuperacion ? (
              <p className="text-sm text-emerald-700 dark:text-emerald-400" role="status">
                {mensajeRecuperacion}
              </p>
            ) : null}
          </form>
        ) : null}
      </div>

      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-700">
        <button
          type="button"
          onClick={() => {
            setMostrarMagic((v) => !v);
            setMostrarRecuperar(false);
            setError(null);
            setMensajeOtp(null);
            setMensajeRecuperacion(null);
          }}
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          {mostrarMagic ? "Ocultar enlace mágico" : "Entrar con enlace mágico (sin contraseña)"}
        </button>
        {mostrarMagic ? (
          <form onSubmit={onMagicLink} className="mt-3 flex flex-col gap-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Recibirás un correo con un enlace seguro. Útil si aún no tienes contraseña o no puedes usarla ahora.
            </p>
            <input
              name="email_magic"
              type="email"
              autoComplete="email"
              required
              placeholder="tu@correo.com"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={cargandoOtp}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {cargandoOtp ? "Enviando…" : "Enviar enlace mágico"}
            </button>
            {mensajeOtp ? (
              <p className="text-sm text-emerald-700 dark:text-emerald-400" role="status">
                {mensajeOtp}
              </p>
            ) : null}
          </form>
        ) : null}
      </div>
    </div>
  );
}
