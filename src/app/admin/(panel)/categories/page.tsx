import { requireAdmin } from "@/lib/auth";
import { adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { EntityManager } from "@/components/admin/entity-manager";
import { deleteCategory, saveCategory } from "../../actions";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

const departments = { clothing: "Clothing", shoes: "Shoes", accessories: "Accessories" };
const genders = { women: "Women", men: "Men", unisex: "Unisex" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const { categories } = await adminTaxonomy(supabase);
  return (
    <>
      <PageHeader title="Kategoritë" description="Kategoritë ndërtojnë automatikisht mega menunë Women/Men dhe filtrat e katalogut." />
      <EntityManager
        title="Kategori"
        rows={categories}
        groupBy="department"
        groupLabels={departments}
        columns={[
          { key: "name", label: "Emri" },
          { key: "nameEn", label: "Anglisht", kind: "muted" },
          { key: "imageUrl", label: "Foto", kind: "image" },
          { key: "slug", label: "Slug", kind: "muted" },
          { key: "genders", label: "Shfaqet te", map: genders },
          { key: "sortOrder", label: "Renditja" },
          { key: "isActive", label: "Aktive", kind: "bool" },
        ]}
        fields={[
          { name: "name", label: "Emri", type: "text" },
          { name: "nameEn", label: "Emri në anglisht", type: "text", hint: "Opsionale — shfaqet në faqen angleze. Bosh = teksti shqip." },
          { name: "slug", label: "Slug", type: "slug", from: "name", hint: "Përdoret në URL: ?category=slug" },
          { name: "department", label: "Departamenti", type: "select", options: Object.entries(departments).map(([value, label]) => ({ value, label })) },
          { name: "genders", label: "Shfaqet në menunë", type: "multicheck", options: Object.entries(genders).map(([value, label]) => ({ value, label })) },
          { name: "imageUrl", label: "Foto (Shop by Category)", type: "image", folder: "categories", aspect: "aspect-[4/5]" },
          { name: "sortOrder", label: "Renditja", type: "number", hint: "Numri më i vogël shfaqet i pari." },
          { name: "isActive", label: "Aktive", type: "checkbox" },
        ]}
        empty={{ name: "", nameEn: "", slug: "", department: "clothing", genders: ["women", "men"], imageUrl: "", sortOrder: 0, isActive: true }}
        save={saveCategory}
        remove={deleteCategory}
      />
    </>
  );
}
