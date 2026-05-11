"use client";

import Link from "next/link";
import * as React from "react";
import { CheckSquare, Inbox, KeyRound, Menu, StickyNote, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = {
  email?: string | null;
};

export function MobileDrawerNav({ email }: Props) {
  const [abierto, setAbierto] = React.useState(false);

  React.useEffect(() => {
    if (!abierto) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setAbierto(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [abierto]);

  React.useEffect(() => {
    if (!abierto) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [abierto]);

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80 md:hidden">
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Abrir menú"
        >
          <Menu className="h-4 w-4" aria-hidden />
          Menú
        </button>
        <Link href="/bandeja" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          AVI
        </Link>
        <ThemeToggle />
      </header>

      {abierto ? (
        <div className="fixed inset-0 z-30 md:hidden" role="dialog" aria-modal="true" aria-label="Navegación">
          <button
            type="button"
            onClick={() => setAbierto(false)}
            className="absolute inset-0 bg-black/40"
            aria-label="Cerrar menú"
          />

          <aside className="absolute left-0 top-0 h-full w-[min(20rem,85vw)] overflow-auto border-r border-zinc-200 bg-zinc-50 p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
                  AVI
                </span>
                <div className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">Navegación</div>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {email ? (
              <p className="mt-3 truncate text-xs text-zinc-500 dark:text-zinc-400" title={email}>
                {email}
              </p>
            ) : null}

            <nav className="mt-4 space-y-1 text-sm">
              <Link
                href="/bandeja"
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                <Inbox className="h-4 w-4 shrink-0" aria-hidden />
                Bandeja
              </Link>
              <Link
                href="/notas"
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                <StickyNote className="h-4 w-4 shrink-0" aria-hidden />
                Notas
              </Link>
              <Link
                href="/tareas"
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                <CheckSquare className="h-4 w-4 shrink-0" aria-hidden />
                Tareas
              </Link>
              <Link
                href="/cuenta/contrasena"
                onClick={() => setAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                <KeyRound className="h-4 w-4 shrink-0" aria-hidden />
                Contraseña
              </Link>
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}

