import { getAdmin } from "@/lib/auth";
import { adminStockMovements } from "@/lib/data/admin";
import { dayRange, formatStoreDateTime, isValidDateString, MOVEMENT_LABELS, todayInStore, type MovementType } from "@/lib/stock-movements";

const TYPES: MovementType[] = ["out", "in", "adjustment"];

/** CSV export of one day's stock movements — admin only. */
export async function GET(request: Request) {
  const admin = await getAdmin();
  if (!admin) return new Response("Unauthorized", { status: 401 });

  const params = new URL(request.url).searchParams;
  const dateParam = params.get("date");
  const date = isValidDateString(dateParam) ? dateParam : todayInStore();
  const typeParam = params.get("type") ?? "";
  const type = (TYPES as string[]).includes(typeParam) ? (typeParam as MovementType) : "";

  const { rows, missing } = await adminStockMovements(admin.supabase, { ...dayRange(date), type });
  if (missing) return new Response("Run supabase/migrations/0003_stock_movements.sql first.", { status: 409 });

  // Prefix cells that start with formula characters to prevent CSV injection in spreadsheets.
  const safe = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    return `"${(/^[=+\-@\t\r]/.test(s) && typeof v !== "number" ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const header = ["Data dhe ora", "Lloji", "Produkti", "Madhësia", "Ngjyra", "SKU", "Ndryshimi", "Gjendja para", "Gjendja pas", "Shënim", "Nga"];
  const lines = [...rows].reverse().map((m) =>
    [
      formatStoreDateTime(m.created_at),
      MOVEMENT_LABELS[m.movement_type],
      m.product_name,
      m.size,
      m.color,
      m.sku,
      m.delta,
      m.stock_before,
      m.stock_after,
      m.note,
      m.created_by_email,
    ]
      .map(safe)
      .join(","),
  );
  // BOM so Excel opens UTF-8 (ë, ç) correctly.
  const csv = "﻿" + [header.map(safe).join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="levizjet-e-stokut-${date}${type ? `-${type}` : ""}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
