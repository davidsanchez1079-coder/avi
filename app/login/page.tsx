import Link from "next/link";
import { LoginForm } from "@/components/login-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Link href="/" className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
          AVI
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Entrar</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Entra con tu correo y contraseña. Si aún no tienes contraseña, usa recuperación o el enlace mágico y luego
          fíjala en «Contraseña» dentro de la app.
        </p>
        <div className="mt-8">
          <LoginForm errorParam={sp.error} />
        </div>
      </div>
    </div>
  );
}
