import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "./env";

/**
 * Cookie-less client for public catalog reads. Safe to use inside `'use cache'`
 * scopes because it never touches request data. RLS limits it to public rows.
 */
export function createPublicSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
