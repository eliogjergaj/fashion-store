import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { buildFacets, countActiveFilters, filterProducts, paginate, sortProducts, type CatalogQuery } from "@/lib/catalog/query";
import { PAGE_SIZE } from "@/lib/config";
import type { Product } from "@/lib/types";
import { CatalogToolbar } from "./catalog-toolbar";
import { FilterPanel, type LockedFacet } from "./filter-panel";
import { Pagination } from "./pagination";
import { getI18n } from "@/lib/i18n/server";

export interface Crumb {
  label: string;
  href?: string;
}

/** Crumb hrefs must already be locale-aware (built with `href()` from getI18n). */
export async function CatalogHeader({ title, description, crumbs }: { title: string; description?: string | null; crumbs: Crumb[] }) {
  const { t } = await getI18n();
  return (
    <header className="mx-auto max-w-[1600px] px-5 pt-8 pb-8 md:px-8 md:pt-12 md:pb-12">
      <nav aria-label={t.catalog.breadcrumb} className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          {crumbs.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {c.href ? (
                <Link href={c.href} className="link-underline hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="display text-4xl md:text-6xl">{title}</h1>
      {description && <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-500">{description}</p>}
    </header>
  );
}

/** Server-rendered catalog grid: filtering, facets, sorting and pagination happen here. `basePath` is locale-aware. */
export async function CatalogView({
  products,
  query,
  basePath,
  rawParams,
  locked,
  relevanceOrder = false,
  emptyMessage,
}: {
  products: Product[];
  query: CatalogQuery;
  basePath: string;
  rawParams: URLSearchParams;
  locked?: LockedFacet[];
  relevanceOrder?: boolean;
  emptyMessage?: string;
}) {
  const { t } = await getI18n();
  const facets = buildFacets(products, query);
  const filtered = sortProducts(filterProducts(products, query), query.sort, relevanceOrder);
  const { items, page, totalPages, total } = paginate(filtered, query.page, PAGE_SIZE);
  const activeCount = countActiveFilters(query) - (locked?.includes("categories") ? query.categories.length : 0) - (locked?.includes("brands") ? query.brands.length : 0);

  return (
    <div className="mx-auto max-w-[1600px] px-5 md:px-8">
      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label={t.catalog.filters}>
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pr-2 pb-8">
            <p className="label mb-2 text-stone-500">{t.catalog.filters}</p>
            <FilterPanel facets={facets} query={query} locked={locked} />
          </div>
        </aside>
        <div>
          <CatalogToolbar total={total} query={query} facets={facets} locked={locked} activeCount={Math.max(0, activeCount)} />
          {items.length === 0 ? (
            <div className="py-24 text-center">
              <p className="display text-3xl">{t.catalog.noResults}</p>
              <p className="mt-3 text-sm text-stone-500">{emptyMessage ?? t.catalog.emptyFiltered}</p>
              <Link href={basePath} className="label link-underline mt-6 inline-block">
                {t.catalog.clearFilters}
              </Link>
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 md:gap-y-14 xl:grid-cols-4">
              {items.map((p, i) => (
                <li key={p.id}>
                  <ProductCard product={p} priority={i < 4} sizes="(min-width:1280px) 20vw, (min-width:768px) 30vw, 50vw" />
                </li>
              ))}
            </ul>
          )}
          <Pagination page={page} totalPages={totalPages} basePath={basePath} params={rawParams} />
        </div>
      </div>
    </div>
  );
}

export async function CatalogSkeleton() {
  const { t } = await getI18n();
  return (
    <div className="mx-auto max-w-[1600px] animate-pulse px-5 pt-12 md:px-8" aria-busy="true" aria-label={t.catalog.loadingProducts}>
      <div className="mb-4 h-3 w-40 bg-stone-100" />
      <div className="mb-12 h-12 w-72 bg-stone-100" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4 lg:ml-[288px]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[3/4] bg-stone-100" />
            <div className="mt-4 h-2.5 w-16 bg-stone-100" />
            <div className="mt-2 h-3 w-3/4 bg-stone-100" />
            <div className="mt-2 h-3 w-12 bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function toURLSearchParams(sp: Record<string, string | string[] | undefined>): URLSearchParams {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (Array.isArray(v)) v.forEach((x) => out.append(k, x));
    else if (v != null) out.set(k, v);
  }
  return out;
}
