import type { CookieOptionsWithName } from "@supabase/ssr";

/** Duración larga para que la sesión sobreviva cierres del navegador (refresh token en cookie). */
const MAX_AGE_SEG = 60 * 60 * 24 * 400; // ~400 días, patrón habitual con Supabase Auth

/**
 * Opciones de cookies alineadas entre navegador, servidor y proxy para sesión estable.
 */
export const supabaseCookieOptions: CookieOptionsWithName = {
  path: "/",
  sameSite: "lax",
  maxAge: MAX_AGE_SEG,
};
