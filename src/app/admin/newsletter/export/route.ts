import { getAdmin } from "@/lib/auth";
import { adminSubscribers } from "@/lib/data/admin";

/** CSV export of newsletter subscribers — admin only. */
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const rows = await adminSubscribers(admin.supabase);
  // Prefix cells that start with formula characters to prevent CSV injection in spreadsheets.
  const safe = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = ["email,created_at", ...rows.map((r) => `${safe(r.email)},${safe(r.created_at)}`)].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
