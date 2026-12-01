import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalog } from "@/lib/data/catalog";
import { parseCatalogQuery, scopeProducts, SYSTEM_COLLECTIONS } from "@/lib/catalog/query";
import { genderLabels } from "@/lib/format";
import type { Catalog } from "@/lib/types";

function describe(handle: string, catalog: Catalog) {
  const system = SYSTEM_COLLECTIONS[handle];
  if (system) return system;
  const col = catalog.collections.find((c) => c.slug === handle);
  return col ? { title: col.title, description: col.description ?? "" } : null;
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const info = describe(handle, await getCatalog());
  if (!info) return { title: "Nuk u gjet" };
  return {
    title: info.title,
    description: info.description,
    alternates: { canonical: `/collections/${handle}` },
    openGraph: { title: info.title, description: info.description, url: `/collections/${handle}` },
  };
}

export default function CollectionPage(props: PageProps<"/collections/[handle]">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CollectionContent {...props} />
    </Suspense>
  );
}

async function CollectionContent({ params, searchParams }: PageProps<"/collections/[handle]">) {
  const [{ handle }, sp, catalog] = await Promise.all([params, searchParams, getCatalog()]);
  const info = describe(handle, catalog);
  const scoped = scopeProducts(handle, catalog.products, catalog.collections);
  if (!info || !scoped) notFound();

  const query = parseCatalogQuery(sp);
  const singleCategory = query.categories.length === 1 ? catalog.categories.find((c) => c.slug === query.categories[0]) : null;
  const singleGender = query.genders.length === 1 ? query.genders[0] : null;

  const title = singleCategory ? singleCategory.name : info.title;
  const crumbs = [
    { label: "Faqja Kryesore", href: "/" },
    ...(singleCategory ? [{ label: info.title, href: `/collections/${handle}` }] : []),
    { label: singleGender && !["women", "men"].includes(handle) ? `${title} · ${genderLabels[singleGender]}` : title },
  ];

  return (
    <>
      <CatalogHeader title={title} description={singleCategory ? null : info.description} crumbs={crumbs} />
      <CatalogView products={scoped} query={query} basePath={`/collections/${handle}`} rawParams={toURLSearchParams(sp)} />
    </>
  );
}
