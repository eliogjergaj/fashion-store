import { requireAdmin } from "@/lib/auth";
import { adminBanners } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { EntityManager } from "@/components/admin/entity-manager";
import { BANNER_PLACEMENTS } from "@/lib/types";
import { deleteBanner, saveBanner } from "../../actions";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function BannersPage() {
  const { supabase } = await requireAdmin();
  const banners = await adminBanners(supabase);
  const labels = Object.fromEntries(BANNER_PLACEMENTS.map((p) => [p.value, p.label]));
  return (
    <>
      <PageHeader
        title="Bannerat promocionalë"
        description="Hero slider, announcement bar, seksioni Sale, kampanjat dhe fotot e mega menusë. Mund t'i planifikoni me datë fillimi/mbarimi."
      />
      <EntityManager
        title="Banner"
        rows={banners}
        groupBy="placement"
        groupLabels={labels}
        columns={[
          { key: "title", label: "Titulli" },
          { key: "imageUrl", label: "Foto", kind: "image" },
          { key: "ctaHref", label: "Linku", kind: "muted" },
          { key: "sortOrder", label: "Renditja" },
          { key: "isActive", label: "Aktiv", kind: "bool" },
        ]}
        fields={[
          { name: "placement", label: "Vendndodhja", type: "select", options: BANNER_PLACEMENTS.map((p) => ({ value: p.value, label: p.label })), hint: BANNER_PLACEMENTS.map((p) => `${p.label}: ${p.hint}`).join(" · ") },
          { name: "eyebrow", label: "Mbititulli (opsional)", type: "text", showIf: { field: "placement", notIn: ["announcement"] } },
          { name: "eyebrowEn", label: "Mbititulli në anglisht", type: "text", hint: "Opsionale — për faqen angleze.", showIf: { field: "placement", notIn: ["announcement"] } },
          { name: "title", label: "Titulli / teksti", type: "text" },
          { name: "titleEn", label: "Titulli / teksti në anglisht", type: "text", hint: "Opsionale — shfaqet në faqen angleze. Bosh = teksti shqip." },
          { name: "subtitle", label: "Nëntitulli", type: "textarea", showIf: { field: "placement", notIn: ["announcement", "menu_women", "menu_men"] } },
          { name: "subtitleEn", label: "Nëntitulli në anglisht", type: "textarea", hint: "Opsionale — për faqen angleze.", showIf: { field: "placement", notIn: ["announcement", "menu_women", "menu_men"] } },
          { name: "imageUrl", label: "Foto (desktop)", type: "image", folder: "banners", aspect: "aspect-[16/9]", showIf: { field: "placement", notIn: ["announcement"] } },
          { name: "mobileImageUrl", label: "Foto për mobile (opsionale)", type: "image", folder: "banners", aspect: "aspect-[4/5]", showIf: { field: "placement", notIn: ["announcement", "promo", "campaign", "menu_women", "menu_men"] } },
          { name: "ctaLabel", label: "Teksti i butonit", type: "text", hint: "p.sh. Bli tani" },
          { name: "ctaLabelEn", label: "Teksti i butonit në anglisht", type: "text", hint: "p.sh. Shop now" },
          { name: "ctaHref", label: "Linku", type: "text", hint: "p.sh. /collections/sale ose https://… — në faqen angleze shtohet vetë /en" },
          { name: "theme", label: "Ngjyra e tekstit", type: "select", options: [{ value: "dark", label: "Tekst i bardhë (foto e errët)" }, { value: "light", label: "Tekst i zi (foto e çelët)" }] },
          { name: "startsAt", label: "Fillon më (opsionale)", type: "datetime" },
          { name: "endsAt", label: "Mbaron më (opsionale)", type: "datetime" },
          { name: "sortOrder", label: "Renditja", type: "number" },
          { name: "isActive", label: "Aktiv", type: "checkbox" },
        ]}
        empty={{ placement: "hero", eyebrow: "", eyebrowEn: "", title: "", titleEn: "", subtitle: "", subtitleEn: "", ctaLabelEn: "", imageUrl: "", mobileImageUrl: "", ctaLabel: "", ctaHref: "", theme: "dark", startsAt: "", endsAt: "", sortOrder: 0, isActive: true }}
        save={saveBanner}
        remove={deleteBanner}
      />
    </>
  );
}
