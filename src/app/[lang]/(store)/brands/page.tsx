import type { Metadata } from "next";
import Link from "next/link";
import { CatalogHeader } from "@/components/catalog/catalog-view";
import { getCatalogFor } from "@/lib/data/catalog";
import { alternatesFor } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return { title: t.brands.title, description: t.brands.description, alternates: alternatesFor(lang, "/brands") };
}

export default async function BrandsPage() {
  const { lang, t, href } = await getI18n();
  const { brands, products } = await getCatalogFor(lang);
  const counts = new Map<string, number>();
  for (const p of products) if (p.brand) counts.set(p.brand.id, (counts.get(p.brand.id) ?? 0) + 1);
  const sorted = [...brands].sort((a, b) => a.name.localeCompare(b.name));
  const groups = new Map<string, typeof sorted>();
  for (const b of sorted) {
    const letter = b.name[0]?.toUpperCase() ?? "#";
    groups.set(letter, [...(groups.get(letter) ?? []), b]);
  }

  return (
    <>
      <CatalogHeader title={t.brands.title} description={t.brands.intro} crumbs={[{ label: t.common.home, href: href("/") }, { label: t.brands.title }]} />
      <div className="mx-auto max-w-[1600px] px-5 md:px-8">
        <nav aria-label={t.brands.letters} className="mb-10 flex flex-wrap gap-3 border-b border-stone-200 pb-4">
          {[...groups.keys()].map((l) => (
            <a key={l} href={`#letter-${l}`} className="label link-underline">
              {l}
            </a>
          ))}
        </nav>
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {[...groups].map(([letter, list]) => (
            <section key={letter} id={`letter-${letter}`} aria-label={letter} className="scroll-mt-40">
              <p className="display mb-4 text-4xl text-stone-400">{letter}</p>
              <ul className="space-y-3">
                {list.map((b) => (
                  <li key={b.id}>
                    <Link href={href(`/brands/${b.slug}`)} className="group flex items-baseline justify-between gap-4">
                      <span className="link-underline text-base">{b.name}</span>
                      <span className="text-xs text-stone-400">{counts.get(b.id) ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
