import Link from "next/link";
import { CambiarContrasenaForm } from "@/components/cambiar-contrasena-form";

/**
 * Tras abrir el enlace del correo de recuperación, la sesión ya está activa;
 * el usuario define aquí la nueva contraseña.
 */
export default function RestablecerContrasenaPage() {
  return (
    <div>
      <Link href="/login" className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">
        ← Ir al inicio de sesión
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Nueva contraseña</h1>
      <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
        Elige una contraseña nueva para tu cuenta. Luego podrás entrar con correo y contraseña en cualquier
        dispositivo.
      </p>
      <div className="mt-8">
        <CambiarContrasenaForm modo="restablecer" />
      </div>
    </div>
  );
}
