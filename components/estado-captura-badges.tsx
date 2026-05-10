"use client";

import Link from "next/link";
import type { EstadoCaptura } from "@/lib/types";

export type PromocionCaptura =
  | { tipo: "nota"; id: string }
  | { tipo: "tarea"; id: string };

type Props = {
  status: EstadoCaptura;
  promocion: PromocionCaptura | null;
  /** En lista: enlaces más compactos */
  compact?: boolean;
};

/**
 * Chips de estado de bandeja: pendiente, archivada, o promovida a nota/tarea.
 */
export function EstadoCapturaBadges({ status, promocion, compact }: Props) {
  if (status === "archived") {
    return (
      <span className="inline-flex items-center rounded-full bg-zinc-200 px-2.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
        Archivada
      </span>
    );
  }

  if (status === "pending") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-950 dark:bg-amber-950/60 dark:text-amber-100">
        Por clasificar
      </span>
    );
  }

  /* classified */
  if (promocion?.tipo === "nota") {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-900 dark:bg-violet-950/70 dark:text-violet-100">
          Promovida · Nota
        </span>
        <Link
          href={`/notas/${promocion.id}`}
          className={`font-medium text-violet-600 underline decoration-violet-300 underline-offset-2 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 ${compact ? "text-xs" : "text-sm"}`}
        >
          Abrir nota
        </Link>
      </span>
    );
  }

  if (promocion?.tipo === "tarea") {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100">
          Promovida · Tarea
        </span>
        <Link
          href={`/tareas/${promocion.id}`}
          className={`font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 ${compact ? "text-xs" : "text-sm"}`}
        >
          Abrir tarea
        </Link>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-violet-100/80 px-2.5 py-0.5 text-xs font-semibold text-violet-900 dark:bg-violet-950/50 dark:text-violet-100">
      Clasificada
    </span>
  );
}
