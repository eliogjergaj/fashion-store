import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { adminListProducts } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { CollectionProducts } from "./collection-products";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function CollectionProductsPage({ params }: PageProps<"/admin/collections/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [{ data: collection }, { data: links }, products] = await Promise.all([
    supabase.from("collections").select("id, title, slug").eq("id", id).maybeSingle(),
    supabase.from("collection_products").select("product_id, sort_order").eq("collection_id", id).order("sort_order"),
    adminListProducts(supabase),
  ]);
  if (!collection) notFound();

  return (
    <>
      <PageHeader
        title={`Koleksioni: ${collection.title}`}
        description="Zgjidhni produktet që i përkasin këtij koleksioni."
        actions={
          <Link href={`/collections/${collection.slug}`} target="_blank" className="text-xs underline underline-offset-4">
            Shiko në dyqan
          </Link>
        }
      />
      <CollectionProducts
        collectionId={collection.id}
        initial={(links ?? []).map((l) => l.product_id as string)}
        products={products.map((p) => ({ id: p.id, name: p.name, sku: p.sku, image: p.images[0]?.url ?? null, status: p.status }))}
      />
    </>
  );
}
