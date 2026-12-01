import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { adminGetProduct, adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { ProductForm, type ProductFormValues } from "../product-form";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [data, tax] = await Promise.all([adminGetProduct(supabase, id), adminTaxonomy(supabase)]);
  if (!data) notFound();
  const p = data.product;

  const initial: ProductFormValues = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    brandId: data.brandId,
    categoryId: data.categoryId,
    gender: p.gender,
    description: p.description,
    nameEn: p.nameEn ?? "",
    descriptionEn: p.descriptionEn ?? "",
    preorderNoteEn: p.preorderNoteEn ?? "",
    price: String(p.price),
    salePrice: p.salePrice != null ? String(p.salePrice) : "",
    status: p.status,
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    isPreorder: p.isPreorder,
    preorderNote: p.preorderNote ?? "",
    lowStockThreshold: String(p.lowStockThreshold),
    images: data.images,
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size ?? "",
      color: v.color ?? "",
      colorHex: v.colorHex ?? "",
      isActive: v.isActive,
      stock: String(v.stock),
    })),
    collectionIds: data.collectionIds,
  };

  return (
    <>
      <PageHeader title={p.name} description={`SKU ${p.sku}`} />
      <ProductForm
        key={p.id}
        initial={initial}
        brands={tax.brands.map((b) => ({ id: b.id, name: b.name }))}
        categories={tax.categories.map((c) => ({ id: c.id, name: c.name }))}
        collections={tax.collections.map((c) => ({ id: c.id, name: c.title }))}
        attributes={{ sizes: tax.sizes, colors: tax.colors }}
      />
    </>
  );
}
