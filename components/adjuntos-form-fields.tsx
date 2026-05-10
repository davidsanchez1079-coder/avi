"use client";

const ACCEPT_ARCHIVOS =
  "image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.pdf,application/pdf";

type Props = {
  /** Prefijo único para ids (accesibilidad cuando hay varios formularios en la página). */
  idPrefix: string;
  /** Deshabilitar mientras sube */
  disabled?: boolean;
};

/**
 * Controles reutilizables: elegir archivos (varios) y tomar foto (cámara en móvil cuando el SO lo permite).
 * Ambos usan name="archivos" para que FormData.getAll("archivos") recoja todo.
 */
export function AdjuntosFormFields({ idPrefix, disabled }: Props) {
  const idGaleria = `${idPrefix}-archivos-galeria`;
  const idCamara = `${idPrefix}-archivos-camara`;

  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Fotos, capturas de pantalla o PDF. En el móvil, «Tomar foto» abre la cámara si el navegador lo permite.
      </p>
      <div className="flex flex-wrap gap-2">
        <label
          htmlFor={idGaleria}
          className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 ${disabled ? "pointer-events-none opacity-50" : ""}`}
        >
          Elegir archivos
        </label>
        <input
          id={idGaleria}
          name="archivos"
          type="file"
          multiple
          disabled={disabled}
          accept={ACCEPT_ARCHIVOS}
          className="sr-only"
        />
        <label
          htmlFor={idCamara}
          className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-violet-300 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 shadow-sm hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-100 dark:hover:bg-violet-950/70 ${disabled ? "pointer-events-none opacity-50" : ""}`}
        >
          Tomar foto
        </label>
        <input
          id={idCamara}
          name="archivos"
          type="file"
          disabled={disabled}
          accept="image/*"
          capture="environment"
          className="sr-only"
        />
      </div>
    </div>
  );
}
