import { AppSidebar } from "@/components/app-sidebar";
import { MobileDrawerNav } from "@/components/mobile-drawer-nav";
import { createClient } from "@/lib/supabase/server";

/** Layout con barra lateral para todas las pantallas autenticadas de la app. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-screen">
      <div className="hidden md:block">
        <AppSidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileDrawerNav email={user?.email ?? null} />
        <main className="min-h-screen flex-1 overflow-auto bg-[var(--background)] p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
