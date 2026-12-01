import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalogFor } from "@/lib/data/catalog";
import { parseCatalogQuery, searchProducts } from "@/lib/catalog/query";
import { fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.search.title, robots: { index: false, follow: true } };
}

export default function SearchPage(props: PageProps<"/[lang]/search">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <SearchContent {...props} />
    </Suspense>
  );
}

async function SearchContent({ searchParams }: PageProps<"/[lang]/search">) {
  const { lang, t, href } = await getI18n();
  const s = t.search;
  const [sp, { products }] = await Promise.all([searchParams, getCatalogFor(lang)]);
  const query = parseCatalogQuery(sp);
  const results = query.q ? searchProducts(products, query.q) : [];

  return (
    <>
      <CatalogHeader
        title={query.q ? `“${query.q}”` : s.title}
        description={query.q ? fmt(s.results, { n: results.length }) : s.hint}
        crumbs={[{ label: t.common.home, href: href("/") }, { label: s.title }]}
      />
      <div className="mx-auto max-w-[1600px] px-5 pb-10 md:px-8">
        <form action={href("/search")} role="search" className="flex max-w-xl items-center gap-3 border-b border-ink pb-2">
          <Search className="size-4" strokeWidth={1.25} />
          <input name="q" type="search" defaultValue={query.q} maxLength={80} placeholder={s.placeholder} aria-label={t.header.searchProducts} className="w-full bg-transparent py-1 text-base outline-none" />
          <button type="submit" className="label">
            {s.submit}
          </button>
        </form>
      </div>
      {query.q && (
        <CatalogView products={results} query={query} basePath={href("/search")} rawParams={toURLSearchParams(sp)} relevanceOrder emptyMessage={s.empty} />
      )}
    </>
  );
}
