import { AppSidebar } from "@/components/app-sidebar";

/** Layout con barra lateral para todas las pantallas autenticadas de la app. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="min-h-screen flex-1 overflow-auto bg-[var(--background)] p-6 md:p-8">{children}</main>
    </div>
  );
}
