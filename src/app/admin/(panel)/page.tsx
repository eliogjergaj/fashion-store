import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListProducts } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { Card } from "@/components/admin/fields";
import { formatPrice, isOnSale, totalStock } from "@/lib/format";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin();
  const [products, subs, banners] = await Promise.all([
    adminListProducts(supabase),
    supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    supabase.from("banners").select("id", { count: "exact", head: true }).eq("is_active", true),
  ]);

  const active = products.filter((p) => p.status === "active");
  const drafts = products.filter((p) => p.status === "draft");
  const outOfStock = active.filter((p) => !p.isPreorder && totalStock(p) === 0);
  const lowStockVariants = active
    .filter((p) => !p.isPreorder)
    .flatMap((p) => p.variants.filter((v) => v.isActive && v.stock > 0 && v.stock <= p.lowStockThreshold).map((v) => ({ p, v })));
  const stockValue = active.reduce((s, p) => s + totalStock(p) * (p.salePrice ?? p.price), 0);

  const stats = [
    { label: "Produkte aktive", value: active.length, href: "/admin/products?status=active" },
    { label: "Drafte", value: drafts.length, href: "/admin/products?status=draft" },
    { label: "Pa stok", value: outOfStock.length, href: "/admin/inventory?filter=out", warn: outOfStock.length > 0 },
    { label: "Variante me stok të ulët", value: lowStockVariants.length, href: "/admin/inventory?filter=low", warn: lowStockVariants.length > 0 },
    { label: "Në ulje", value: active.filter(isOnSale).length, href: "/admin/pricing" },
    { label: "Banner aktivë", value: banners.count ?? 0, href: "/admin/banners" },
    { label: "Abonentë newsletter", value: subs.count ?? 0, href: "/admin/newsletter" },
    { label: "Vlera e stokut", value: formatPrice(stockValue), href: "/admin/inventory" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Pasqyrë e katalogut dhe stokut. Porositë konfirmohen manualisht në WhatsApp." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group border border-stone-200 bg-paper p-5 transition-colors hover:border-ink">
            <p className="text-xs text-stone-500">{s.label}</p>
            <p className={`mt-2 text-2xl font-medium tabular-nums ${s.warn ? "text-sale" : ""}`}>{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Stok i ulët" actions={<Link href="/admin/inventory?filter=low" className="text-xs underline underline-offset-4">Menaxho stokun</Link>}>
          {lowStockVariants.length === 0 ? (
            <p className="text-sm text-stone-500">Asnjë variant me stok të ulët.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {lowStockVariants.slice(0, 10).map(({ p, v }) => (
                <li key={v.id} className="flex items-center justify-between gap-4 py-2">
                  <Link href={`/admin/products/${p.id}`} className="min-w-0 truncate hover:underline">
                    {p.name} <span className="text-stone-500">· {[v.size, v.color].filter(Boolean).join(" / ")}</span>
                  </Link>
                  <span className="flex items-center gap-1 text-sale tabular-nums">
                    <AlertTriangle className="size-3.5" /> {v.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Pa stok" actions={<Link href="/admin/inventory?filter=out" className="text-xs underline underline-offset-4">Shiko të gjitha</Link>}>
          {outOfStock.length === 0 ? (
            <p className="text-sm text-stone-500">Të gjitha produktet aktive kanë stok.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {outOfStock.slice(0, 10).map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2">
                  <Link href={`/admin/products/${p.id}`} className="truncate hover:underline">
                    {p.name}
                  </Link>
                  <span className="text-xs text-stone-500">{p.sku}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Si funksionojnë porositë" className="mt-6">
        <ol className="space-y-2 text-sm text-ink-soft">
          <li>1. Klienti zgjedh produktet dhe klikon “Porosit përmes WhatsApp” — mesazhi përmban emrat, SKU-të, madhësitë, ngjyrat, sasitë dhe çmimet.</li>
          <li>2. Ju e merrni mesazhin në WhatsApp, konfirmoni disponueshmërinë dhe merrni të dhënat e dorëzimit në bisedë.</li>
          <li>3. Pas konfirmimit, zbritni stokun manualisht te <Link href="/admin/inventory" className="underline">Stoku</Link>. Faqja nuk rezervon stok automatikisht.</li>
        </ol>
        <Link href="/admin/products/new" className="mt-4 inline-flex items-center gap-1 text-sm font-medium">
          Shto një produkt të ri <ArrowRight className="size-4" />
        </Link>
      </Card>
    </>
  );
}
