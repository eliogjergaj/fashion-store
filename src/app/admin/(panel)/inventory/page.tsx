import { requireAdmin } from "@/lib/auth";
import { adminListProducts } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { ButtonLink } from "@/components/ui/button";
import { InventoryTable, type InventoryRow } from "./inventory-table";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  const { supabase } = await requireAdmin();
  const [sp, products] = await Promise.all([searchParams, adminListProducts(supabase)]);
  const rows: InventoryRow[] = products.flatMap((p) =>
    p.variants.map((v) => ({
      variantId: v.id,
      productId: p.id,
      productName: p.name,
      productStatus: p.status,
      isPreorder: p.isPreorder,
      threshold: p.lowStockThreshold,
      image: p.images[0]?.url ?? null,
      sku: v.sku,
      size: v.size,
      color: v.color,
      isActive: v.isActive,
      stock: v.stock,
    })),
  );
  const filter = typeof sp.filter === "string" ? sp.filter : "";
  return (
    <>
      <PageHeader
        title="Stoku"
        description="Gjendja aktuale e çdo varianti. Për shitjet dhe furnizimet e përditshme përdorni “Lëvizjet e stokut”: aty mjafton të shkruani sasinë dhe ruhet historiku. Ndryshimet direkte këtu regjistrohen si korrigjime."
        actions={<ButtonLink href="/admin/stock-movements" size="sm">Lëvizjet e stokut</ButtonLink>}
      />
      <InventoryTable key={filter} rows={rows} initialFilter={filter} />
    </>
  );
}
