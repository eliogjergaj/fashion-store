import { requireAdmin } from "@/lib/auth";
import { adminListProducts, adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { buttonClasses } from "@/components/ui/button";
import Link from "next/link";
import { ProductsTable } from "./products-table";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const { supabase } = await requireAdmin();
  const [sp, products, { categories, brands }] = await Promise.all([searchParams, adminListProducts(supabase), adminTaxonomy(supabase)]);
  const flag = typeof sp.flag === "string" ? sp.flag : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const titles: Record<string, string> = { featured: "Featured", best: "Best Sellers", new: "New Arrivals" };

  return (
    <>
      <PageHeader
        title={titles[flag] ?? "Produktet"}
        description={titles[flag] ? `Aktivizoni ose çaktivizoni statusin "${titles[flag]}" direkt nga lista.` : `${products.length} produkte gjithsej`}
        actions={
          <Link href="/admin/products/new" className={buttonClasses("primary", "sm")}>
            + Shto produkt
          </Link>
        }
      />
      <ProductsTable
        key={`${flag}-${status}`}
        products={products}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        brands={brands.map((b) => ({ id: b.id, name: b.name }))}
        initialFlag={flag}
        initialStatus={status}
      />
    </>
  );
}
