import type { Metadata } from "next";
import { Suspense } from "react";
import { siteConfig } from "@/lib/config";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Hyrje" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5">
      <div className="w-full max-w-sm bg-paper p-8 shadow-sm md:p-10">
        <p className="display text-center text-3xl tracking-[0.3em]">{siteConfig.name}</p>
        <p className="label mt-2 text-center text-stone-500">Paneli i administrimit</p>
        {isSupabaseConfigured ? (
          <Suspense>
            <LoginForm />
          </Suspense>
        ) : (
          <div className="mt-8 space-y-3 text-sm leading-relaxed text-ink-soft">
            <p className="font-medium text-ink">Supabase nuk është konfiguruar.</p>
            <p>
              Vendosni <code className="bg-stone-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> dhe{" "}
              <code className="bg-stone-100 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> në <code className="bg-stone-100 px-1">.env.local</code>, ekzekutoni migrimet
              dhe krijoni një administrator (shih README.md).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
