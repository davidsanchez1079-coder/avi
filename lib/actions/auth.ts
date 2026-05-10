"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/** Cierra sesión en Supabase y envía al login. */
export async function cerrarSesion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
