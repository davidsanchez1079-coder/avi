import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseCookieOptions } from "@/lib/supabase/auth-cookies";
import { getSupabaseCredentials } from "@/lib/supabase/credentials";

/** Cliente Supabase en el servidor (Server Components y Server Actions). */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseCredentials();

  return createServerClient(
    url,
    anonKey,
    {
      cookieOptions: supabaseCookieOptions,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            /* set desde Server Component sin mutar cookies */
          }
        },
      },
    },
  );
}
