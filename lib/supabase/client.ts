import { createBrowserClient } from "@supabase/ssr";
import { supabaseCookieOptions } from "@/lib/supabase/auth-cookies";
import { getSupabaseCredentials } from "@/lib/supabase/credentials";

/** Cliente Supabase en el navegador (formularios, login). */
export function createClient() {
  const { url, anonKey } = getSupabaseCredentials();
  return createBrowserClient(url, anonKey, {
    cookieOptions: supabaseCookieOptions,
  });
}
