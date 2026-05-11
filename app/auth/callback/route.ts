import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/** Ruta interna permitida tras auth (evita redirección abierta). */
function destinoSeguro(next: string | null): string {
  const fallback = "/bandeja";
  if (next == null || next === "") return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}

/**
 * Intercambia el código PKCE (magic link, recuperación de contraseña, etc.) por sesión en cookies.
 * Usa ?next=/ruta para enviar al usuario a contraseña nueva tras recovery.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = destinoSeguro(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth", origin));
}
