import { requireAdmin } from "@/lib/auth";
import { adminListProducts, adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { PricingTable } from "./pricing-table";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function PricingPage() {
  const { supabase } = await requireAdmin();
  const [products, tax] = await Promise.all([adminListProducts(supabase), adminTaxonomy(supabase)]);
  return (
    <>
      <PageHeader title="Çmimet & uljet" description="Ndryshoni çmimet direkt nga tabela ose aplikoni ulje në grup (sipas produkteve, kategorisë ose markës)." />
      <PricingTable
        products={products.map((p) => ({ id: p.id, name: p.name, sku: p.sku, price: p.price, salePrice: p.salePrice, category: p.category?.name ?? "—", brand: p.brand?.name ?? "—", status: p.status }))}
        categories={tax.categories.map((c) => ({ id: c.id, name: c.name }))}
        brands={tax.brands.map((b) => ({ id: b.id, name: b.name }))}
      />
    </>
  );
}
