import { requireAdmin } from "@/lib/auth";
import { adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { emptyProduct, ProductForm } from "../product-form";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const tax = await adminTaxonomy(supabase);
  return (
    <>
      <PageHeader title="Shto produkt" description="Plotësoni të dhënat, ngarkoni fotot dhe krijoni variantet me stok." />
      <ProductForm
        initial={emptyProduct}
        brands={tax.brands.map((b) => ({ id: b.id, name: b.name }))}
        categories={tax.categories.map((c) => ({ id: c.id, name: c.name }))}
        collections={tax.collections.map((c) => ({ id: c.id, name: c.title }))}
        attributes={{ sizes: tax.sizes, colors: tax.colors }}
      />
    </>
  );
}
