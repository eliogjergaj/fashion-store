import { requireAdmin } from "@/lib/auth";
import { adminTaxonomy } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { EntityManager } from "@/components/admin/entity-manager";
import { deleteColor, deleteSize, saveColor, saveSize } from "../../actions";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

const groups = { clothing: "Veshje (XS–XXL)", waist: "Bel (xhinse)", shoes: "Këpucë (EU)", tailoring: "Kostume (46–56)", "one-size": "Një madhësi" };

export default async function AttributesPage() {
  const { supabase } = await requireAdmin();
  const { sizes, colors } = await adminTaxonomy(supabase);
  return (
    <>
      <PageHeader title="Madhësitë & ngjyrat" description="Listat që përdoren për gjenerimin e varianteve te produkti. Ndryshimet nuk prekin variantet ekzistuese." />
      <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
        <section>
          <h2 className="mb-2 text-sm font-medium">Madhësitë</h2>
          <EntityManager
            title="Madhësi"
            rows={sizes}
            groupBy="sizeGroup"
            groupLabels={groups}
            columns={[
              { key: "label", label: "Madhësia" },
              { key: "sortOrder", label: "Renditja" },
            ]}
            fields={[
              { name: "label", label: "Etiketa", type: "text", hint: "p.sh. M, 42, One Size" },
              { name: "sizeGroup", label: "Grupi", type: "select", options: Object.entries(groups).map(([value, label]) => ({ value, label })) },
              { name: "sortOrder", label: "Renditja", type: "number" },
            ]}
            empty={{ label: "", sizeGroup: "clothing", sortOrder: 0 }}
            save={saveSize}
            remove={deleteSize}
          />
        </section>
        <section>
          <h2 className="mb-2 text-sm font-medium">Ngjyrat</h2>
          <EntityManager
            title="Ngjyrë"
            rows={colors}
            columns={[
              { key: "name", label: "Ngjyra" },
              { key: "nameEn", label: "Anglisht", kind: "muted" },
              { key: "hex", label: "HEX", kind: "color" },
              { key: "sortOrder", label: "Renditja" },
            ]}
            fields={[
              { name: "name", label: "Emri", type: "text", hint: "p.sh. E zezë" },
              { name: "nameEn", label: "Emri në anglisht", type: "text", hint: "p.sh. Black — shfaqet në faqen angleze" },
              { name: "hex", label: "Kodi i ngjyrës", type: "color" },
              { name: "sortOrder", label: "Renditja", type: "number" },
            ]}
            empty={{ name: "", nameEn: "", hex: "#000000", sortOrder: 0 }}
            save={saveColor}
            remove={deleteColor}
          />
        </section>
      </div>
    </>
  );
}
