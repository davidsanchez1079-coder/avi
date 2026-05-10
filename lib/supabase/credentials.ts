/**
 * URL y anon key efectivas (env real o placeholders solo en desarrollo).
 */

let avisoPlaceholderMostrado = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
}

export function getSupabaseCredentials(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (url && anonKey) return { url, anonKey };

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY son obligatorias en producción.",
    );
  }

  if (!avisoPlaceholderMostrado) {
    avisoPlaceholderMostrado = true;
    console.warn(
      "[supabase] Sin URL/anon key en .env.local: se usan placeholders de desarrollo (auth y datos no funcionarán hasta configurar Supabase).",
    );
  }

  return {
    url: "https://dev-placeholder.supabase.co",
    anonKey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.dev-placeholder-not-a-real-key",
  };
}
