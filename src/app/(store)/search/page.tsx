import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalog } from "@/lib/data/catalog";
import { parseCatalogQuery, searchProducts } from "@/lib/catalog/query";

export const metadata: Metadata = {
  title: "Kërko",
  robots: { index: false, follow: true },
};

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <SearchContent {...props} />
    </Suspense>
  );
}

async function SearchContent({ searchParams }: PageProps<"/search">) {
  const [sp, { products }] = await Promise.all([searchParams, getCatalog()]);
  const query = parseCatalogQuery(sp);
  const results = query.q ? searchProducts(products, query.q) : [];

  return (
    <>
      <CatalogHeader
        title={query.q ? `“${query.q}”` : "Kërko"}
        description={query.q ? `${results.length} rezultate për kërkimin tuaj.` : "Kërkoni sipas emrit të produktit, markës ose kategorisë."}
        crumbs={[{ label: "Faqja Kryesore", href: "/" }, { label: "Kërko" }]}
      />
      <div className="mx-auto max-w-[1600px] px-5 pb-10 md:px-8">
        <form action="/search" role="search" className="flex max-w-xl items-center gap-3 border-b border-ink pb-2">
          <Search className="size-4" strokeWidth={1.25} />
          <input name="q" type="search" defaultValue={query.q} maxLength={80} placeholder="Kërko produkte…" aria-label="Kërko produkte" className="w-full bg-transparent py-1 text-base outline-none" />
          <button type="submit" className="label">
            Kërko
          </button>
        </form>
      </div>
      {query.q && (
        <CatalogView
          products={results}
          query={query}
          basePath="/search"
          rawParams={toURLSearchParams(sp)}
          relevanceOrder
          emptyMessage="Provoni një term tjetër ose shfletoni kategoritë."
        />
      )}
    </>
  );
}
