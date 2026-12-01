import { requireAdmin } from "@/lib/auth";
import { adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { EntityManager } from "@/components/admin/entity-manager";
import { deleteBrand, saveBrand } from "../../actions";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function BrandsAdminPage() {
  const { supabase } = await requireAdmin();
  const { brands } = await adminTaxonomy(supabase);
  return (
    <>
      <PageHeader title="Markat" description="Markat “Featured” shfaqen në seksionin Featured Brands të faqes kryesore." />
      <EntityManager
        title="Markë"
        rows={brands}
        columns={[
          { key: "name", label: "Emri" },
          { key: "logoUrl", label: "Logo", kind: "image" },
          { key: "slug", label: "Slug", kind: "muted" },
          { key: "isFeatured", label: "Featured", kind: "bool" },
          { key: "sortOrder", label: "Renditja" },
        ]}
        fields={[
          { name: "name", label: "Emri", type: "text" },
          { name: "slug", label: "Slug", type: "slug", from: "name", hint: "/brands/slug" },
          { name: "description", label: "Përshkrimi", type: "textarea" },
          { name: "descriptionEn", label: "Përshkrimi në anglisht", type: "textarea", hint: "Opsionale — shfaqet në faqen angleze. Bosh = teksti shqip." },
          { name: "logoUrl", label: "Logo (opsionale)", type: "image", folder: "brands", aspect: "aspect-[2/1]", hint: "PNG me sfond transparent. Pa logo shfaqet emri." },
          { name: "isFeatured", label: "Featured në faqen kryesore", type: "checkbox" },
          { name: "sortOrder", label: "Renditja", type: "number" },
        ]}
        empty={{ name: "", slug: "", description: "", descriptionEn: "", logoUrl: "", isFeatured: false, sortOrder: 0 }}
        save={saveBrand}
        remove={deleteBrand}
      />
    </>
  );
}
