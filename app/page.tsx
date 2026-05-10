import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/** Entrada: manda al login o a la bandeja según la sesión. */
export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/bandeja");
  redirect("/login");
}
