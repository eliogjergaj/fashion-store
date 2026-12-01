import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListProducts, adminStockMovements, STOCK_MOVEMENTS_LIMIT } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import {
  dayRange,
  formatStoreDateTime,
  isValidDateString,
  MOVEMENT_LABELS,
  summarizeMovements,
  todayInStore,
  type MovementType,
} from "@/lib/stock-movements";
import { MovementForm, type MovementProduct } from "./movement-form";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

const TYPES: MovementType[] = ["out", "in", "adjustment"];
const rowsLabel = (n: number) => `${n} ${n === 1 ? "rresht" : "rreshta"}`;

const badge: Record<MovementType, string> = {
  out: "bg-red-50 text-sale",
  in: "bg-emerald-50 text-emerald-800",
  adjustment: "bg-stone-100 text-stone-600",
};

export default async function StockMovementsPage({ searchParams }: PageProps<"/admin/stock-movements">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const today = todayInStore();
  const date = isValidDateString(sp.date) ? sp.date : today;
  const type = typeof sp.type === "string" && (TYPES as string[]).includes(sp.type) ? (sp.type as MovementType) : "";
  const range = dayRange(date);

  const [products, movements, dayAll] = await Promise.all([
    adminListProducts(supabase),
    adminStockMovements(supabase, { ...range, type }),
    // Totals for the day are always computed over every type.
    type ? adminStockMovements(supabase, range) : null,
  ]);
  const summary = summarizeMovements((dayAll ?? movements).rows);
  const truncated = movements.truncated || Boolean(dayAll?.truncated);

  const formProducts: MovementProduct[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    image: p.images[0]?.url ?? null,
    status: p.status,
    variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, size: v.size, color: v.color, isActive: v.isActive, stock: v.stock })),
  }));

  const isToday = date === today;
  const dayLabel = isToday ? "Sot" : formatStoreDateTime(range.from).slice(0, 10);
  const exportHref = `/admin/stock-movements/export?date=${date}${type ? `&type=${type}` : ""}`;

  return (
    <>
      <PageHeader
        title="Lëvizjet e stokut"
        description="Shënoni sa copë u shitën ose hynë në dyqan. Sistemi e rrit ose e ul gjendjen automatikisht dhe ruan historikun."
      />

      {movements.missing ? (
        <div className="border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed">
          <p className="font-medium">Ky seksion duhet aktivizuar një herë në databazë.</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Hapni Supabase → projekti juaj → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
            <li>
              Ngjisni të gjithë përmbajtjen e skedarit <code className="bg-paper px-1">supabase/migrations/0003_stock_movements.sql</code> dhe shtypni <strong>Run</strong>.
            </li>
            <li>Rifreskoni këtë faqe.</li>
          </ol>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
          <section aria-labelledby="new-movement">
            <h2 id="new-movement" className="mb-3 text-sm font-medium">
              Regjistro lëvizje të re
            </h2>
            <MovementForm products={formProducts} />
          </section>

          <section aria-labelledby="history">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <h2 id="history" className="text-sm font-medium">
                Historiku — {dayLabel}
              </h2>
              <form action="/admin/stock-movements" className="flex flex-wrap items-end gap-2">
                <label className="text-xs text-stone-500">
                  <span className="mb-1 block">Data</span>
                  <input type="date" name="date" defaultValue={date} max={today} className="input h-9 w-auto py-0" />
                </label>
                <label className="text-xs text-stone-500">
                  <span className="mb-1 block">Lloji</span>
                  <select name="type" defaultValue={type} className="input h-9 w-auto py-0">
                    <option value="">Të gjitha</option>
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {MOVEMENT_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="h-9 border border-ink px-3 text-xs hover:bg-ink hover:text-paper">
                  Shfaq
                </button>
                {!isToday && (
                  <Link href="/admin/stock-movements" className="h-9 px-2 text-xs leading-9 text-stone-500 underline hover:text-ink">
                    Sot
                  </Link>
                )}
              </form>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-3">
              <div className="border border-stone-200 bg-paper p-4">
                <p className="text-xs text-stone-500">Copë të shitura</p>
                <p className="mt-1 text-2xl font-medium tabular-nums text-sale">{summary.soldUnits}</p>
                <p className="text-[0.7rem] text-stone-500">{rowsLabel(summary.sales)}</p>
              </div>
              <div className="border border-stone-200 bg-paper p-4">
                <p className="text-xs text-stone-500">Copë që hynë</p>
                <p className="mt-1 text-2xl font-medium tabular-nums text-emerald-800">{summary.receivedUnits}</p>
                <p className="text-[0.7rem] text-stone-500">{rowsLabel(summary.receipts)}</p>
              </div>
              <div className="border border-stone-200 bg-paper p-4">
                <p className="text-xs text-stone-500">Korrigjime</p>
                <p className="mt-1 text-2xl font-medium tabular-nums">
                  {summary.adjustmentNet > 0 ? `+${summary.adjustmentNet}` : summary.adjustmentNet}
                </p>
                <p className="text-[0.7rem] text-stone-500">{rowsLabel(summary.adjustments)}</p>
              </div>
            </div>

            {truncated && (
              <p className="mb-3 text-xs text-amber-700">Shfaqen {STOCK_MOVEMENTS_LIMIT} lëvizjet e fundit të ditës; shkarkoni CSV për listën e plotë.</p>
            )}

            <div className="border border-stone-200 bg-paper">
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-2.5">
                <span className="text-xs text-stone-500">{movements.rows.length} lëvizje</span>
                <a href={exportHref} className="flex items-center gap-1.5 text-xs hover:underline">
                  <Download className="size-3.5" /> Shkarko CSV
                </a>
              </div>
              <div className="overflow-x-auto">
                <table className="table-stack w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                      <th className="px-3 py-2.5 font-normal">Ora</th>
                      <th className="px-3 py-2.5 font-normal">Lloji</th>
                      <th className="px-3 py-2.5 font-normal">Produkti</th>
                      <th className="px-3 py-2.5 text-right font-normal">Sasia</th>
                      <th className="px-3 py-2.5 text-right font-normal">Gjendja</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.rows.map((m) => (
                      <tr key={m.id} className="border-b border-stone-100 align-top">
                        <td data-label="Ora" className="px-3 py-2.5 whitespace-nowrap tabular-nums text-stone-500">{formatStoreDateTime(m.created_at).slice(11)}</td>
                        <td data-label="Lloji" className="px-3 py-2.5">
                          <span className={`px-1.5 py-0.5 text-[0.7rem] whitespace-nowrap ${badge[m.movement_type]}`}>{MOVEMENT_LABELS[m.movement_type]}</span>
                        </td>
                        <td className="stack-main px-3 py-2.5">
                          {m.product_id ? (
                            <Link href={`/admin/products/${m.product_id}`} className="hover:underline">
                              {m.product_name}
                            </Link>
                          ) : (
                            <span>
                              {m.product_name} <span className="text-[0.7rem] text-stone-400">(fshirë)</span>
                            </span>
                          )}
                          <p className="text-xs text-stone-500">
                            {[m.size, m.color].filter(Boolean).join(" · ") || "—"} · <span className="font-mono">{m.sku}</span>
                          </p>
                          {m.note && <p className="mt-0.5 text-xs text-stone-600">“{m.note}”</p>}
                          {m.created_by_email && <p className="mt-0.5 text-[0.7rem] text-stone-400">{m.created_by_email}</p>}
                        </td>
                        <td data-label="Sasia" className={`px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap ${m.delta < 0 ? "text-sale" : "text-emerald-800"}`}>
                          {m.delta > 0 ? `+${m.delta}` : `−${-m.delta}`}
                        </td>
                        <td data-label="Gjendja (para → pas)" className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-stone-600">
                          <span>
                            {m.stock_before} → <strong className="text-ink">{m.stock_after}</strong>
                          </span>
                        </td>
                      </tr>
                    ))}
                    {movements.rows.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-stone-500">
                          Asnjë lëvizje {isToday ? "sot" : "në këtë datë"}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
