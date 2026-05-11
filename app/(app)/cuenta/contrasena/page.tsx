import Link from "next/link";
import { CambiarContrasenaForm } from "@/components/cambiar-contrasena-form";

/** Cambiar contraseña estando ya dentro de la app. */
export default function CuentaContrasenaPage() {
  return (
    <div>
      <Link href="/bandeja" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Volver
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Contraseña</h1>
      <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
        Define o cambia la contraseña de tu cuenta. Si solo usabas enlace mágico, aquí puedes activar el acceso con
        correo y contraseña para el día a día.
      </p>
      <div className="mt-8">
        <CambiarContrasenaForm modo="cuenta" />
      </div>
    </div>
  );
}
