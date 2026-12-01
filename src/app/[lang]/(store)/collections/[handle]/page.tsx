import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalogFor } from "@/lib/data/catalog";
import { isSystemCollection, parseCatalogQuery, scopeProducts } from "@/lib/catalog/query";
import { alternatesFor } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";
import type { Catalog } from "@/lib/types";

function describe(handle: string, catalog: Catalog, t: Dictionary) {
  if (isSystemCollection(handle)) return t.collections.system[handle];
  const col = catalog.collections.find((c) => c.slug === handle);
  return col ? { title: col.title, description: col.description ?? "" } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/collections/[handle]">): Promise<Metadata> {
  const [{ handle }, { lang, t }] = await Promise.all([params, getI18n()]);
  const info = describe(handle, await getCatalogFor(lang), t);
  if (!info) return { title: t.meta.notFound };
  const path = `/collections/${handle}`;
  return {
    title: info.title,
    description: info.description,
    alternates: alternatesFor(lang, path),
    openGraph: { title: info.title, description: info.description, url: alternatesFor(lang, path).canonical },
  };
}

export default function CollectionPage(props: PageProps<"/[lang]/collections/[handle]">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CollectionContent {...props} />
    </Suspense>
  );
}

async function CollectionContent({ params, searchParams }: PageProps<"/[lang]/collections/[handle]">) {
  const { lang, t, href } = await getI18n();
  const [{ handle }, sp, catalog] = await Promise.all([params, searchParams, getCatalogFor(lang)]);
  const info = describe(handle, catalog, t);
  const scoped = scopeProducts(handle, catalog.products, catalog.collections);
  if (!info || !scoped) notFound();

  const query = parseCatalogQuery(sp);
  const singleCategory = query.categories.length === 1 ? catalog.categories.find((c) => c.slug === query.categories[0]) : null;
  const singleGender = query.genders.length === 1 ? query.genders[0] : null;

  const title = singleCategory ? singleCategory.name : info.title;
  const crumbs = [
    { label: t.common.home, href: href("/") },
    ...(singleCategory ? [{ label: info.title, href: href(`/collections/${handle}`) }] : []),
    { label: singleGender && !["women", "men"].includes(handle) ? `${title} · ${t.gender[singleGender]}` : title },
  ];

  return (
    <>
      <CatalogHeader title={title} description={singleCategory ? null : info.description} crumbs={crumbs} />
      <CatalogView products={scoped} query={query} basePath={href(`/collections/${handle}`)} rawParams={toURLSearchParams(sp)} />
    </>
  );
}
