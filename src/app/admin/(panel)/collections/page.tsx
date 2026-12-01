import { requireAdmin } from "@/lib/auth";
import { adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { EntityManager } from "@/components/admin/entity-manager";
import { deleteCollection, saveCollection } from "../../actions";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function CollectionsPage() {
  const { supabase } = await requireAdmin();
  const { collections } = await adminTaxonomy(supabase);
  return (
    <>
      <PageHeader title="Koleksionet" description="Koleksionet “Featured” shfaqen në faqen kryesore. Çdo koleksion ka faqen e vet: /collections/slug." />
      <EntityManager
        title="Koleksion"
        rows={collections}
        rowLink={{ label: "Produktet", hrefPrefix: "/admin/collections/" }}
        columns={[
          { key: "title", label: "Titulli" },
          { key: "imageUrl", label: "Foto", kind: "image" },
          { key: "slug", label: "Slug", kind: "muted" },
          { key: "productCount", label: "Produkte" },
          { key: "isFeatured", label: "Featured", kind: "bool" },
          { key: "isActive", label: "Aktiv", kind: "bool" },
        ]}
        fields={[
          { name: "title", label: "Titulli", type: "text" },
          { name: "slug", label: "Slug", type: "slug", from: "title", hint: "/collections/slug" },
          { name: "titleEn", label: "Titulli në anglisht", type: "text", hint: "Opsionale — shfaqet në faqen angleze. Bosh = teksti shqip." },
          { name: "description", label: "Përshkrimi", type: "textarea" },
          { name: "descriptionEn", label: "Përshkrimi në anglisht", type: "textarea", hint: "Opsionale — shfaqet në faqen angleze. Bosh = teksti shqip." },
          { name: "imageUrl", label: "Foto", type: "image", folder: "collections", aspect: "aspect-[3/4]" },
          { name: "isFeatured", label: "Featured në faqen kryesore", type: "checkbox" },
          { name: "isActive", label: "Aktiv", type: "checkbox" },
          { name: "sortOrder", label: "Renditja", type: "number" },
        ]}
        empty={{ title: "", titleEn: "", slug: "", description: "", descriptionEn: "", imageUrl: "", isFeatured: true, isActive: true, sortOrder: 0 }}
        save={saveCollection}
        remove={deleteCollection}
      />
    </>
  );
}
