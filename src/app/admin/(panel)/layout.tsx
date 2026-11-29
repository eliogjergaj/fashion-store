import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminShell } from "@/components/admin/shell";
import { ToastProvider } from "@/components/admin/toast";

// Admin pages are always request-time (auth); skip instant-navigation validation.
export const instant = false;

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ToastProvider>
      <Suspense fallback={<div className="p-10 text-sm text-stone-500">Duke ngarkuar…</div>}>
        <Gate>{children}</Gate>
      </Suspense>
    </ToastProvider>
  );
}

/** Server-side authorization gate: only verified admins ever see panel markup. */
async function Gate({ children }: { children: React.ReactNode }) {
  await connection(); // admin is always rendered per request, never prerendered
  if (!isSupabaseConfigured) redirect("/admin/login");
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?error=unauthorized");
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
