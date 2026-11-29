import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string | null;
  supabase: Awaited<ReturnType<typeof createServerSupabase>>;
}

/**
 * Data Access Layer for admin auth. Verifies the JWT with Supabase Auth and
 * checks the `profiles` table for the admin role. Returns null otherwise.
 */
export async function getAdmin(): Promise<AdminSession | null> {
  // Auth is per-request by nature; tell Next.js before touching cookies/clock.
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createServerSupabase();
  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") return null;
  return {
    userId: userData.user.id,
    email: profile.email ?? userData.user.email ?? "",
    fullName: profile.full_name ?? null,
    supabase,
  };
}

/** Use in admin pages. Redirects to login when not an authorized admin. */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?error=unauthorized");
  return admin;
}

/** Use in Server Actions: throws instead of redirecting. */
export async function assertAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Nuk keni autorizim për këtë veprim.");
  return admin;
}
