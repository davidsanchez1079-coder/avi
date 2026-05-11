import Link from "next/link";
import { Inbox, KeyRound, StickyNote, CheckSquare } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/server";
import { cerrarSesion } from "@/lib/actions/auth";

/** Barra lateral con marca AVI y accesos principales de Fase 1. */
export async function AppSidebar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
        <Link href="/bandeja" className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
            AVI
          </span>
          <span className="mt-0.5 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Agenda Virtual Inteligente
          </span>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3 text-sm">
        <Link
          href="/bandeja"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
        >
          <Inbox className="h-4 w-4 shrink-0" aria-hidden />
          Bandeja
        </Link>
        <Link
          href="/notas"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
        >
          <StickyNote className="h-4 w-4 shrink-0" aria-hidden />
          Notas
        </Link>
        <Link
          href="/tareas"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
        >
          <CheckSquare className="h-4 w-4 shrink-0" aria-hidden />
          Tareas
        </Link>
        <Link
          href="/cuenta/contrasena"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-zinc-700 hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
        >
          <KeyRound className="h-4 w-4 shrink-0" aria-hidden />
          Contraseña
        </Link>
      </nav>
      <div className="mt-auto space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs text-zinc-500 dark:text-zinc-400" title={user?.email ?? ""}>
            {user?.email ?? ""}
          </span>
          <ThemeToggle />
        </div>
        <form action={cerrarSesion}>
          <button
            type="submit"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
