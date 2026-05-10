import { createBrowserClient } from "@supabase/ssr";

/** Cliente Supabase en el navegador (formularios, login). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
