import Link from "next/link";
import { NuevaCapturaForm } from "@/components/nueva-captura-form";

/** Formulario para crear una captura en la bandeja. */
export default function NuevaCapturaPage() {
  return (
    <div>
      <Link href="/bandeja" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Volver a la bandeja
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Nueva entrada</h1>
      <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Añade texto, un enlace y/o archivos. Debe haber al menos una de esas cosas.
      </p>
      <div className="mt-8">
        <NuevaCapturaForm />
      </div>
    </div>
  );
}
