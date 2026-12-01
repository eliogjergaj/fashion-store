import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalogFor } from "@/lib/data/catalog";
import { parseCatalogQuery } from "@/lib/catalog/query";
import { alternatesFor, fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/brands/[slug]">): Promise<Metadata> {
  const [{ slug }, { lang, t }] = await Promise.all([params, getI18n()]);
  const brand = (await getCatalogFor(lang)).brands.find((b) => b.slug === slug);
  if (!brand) return { title: t.meta.notFound };
  return {
    title: brand.name,
    description: brand.description ?? fmt(t.meta.brandProducts, { name: brand.name }),
    alternates: alternatesFor(lang, `/brands/${slug}`),
  };
}

export default function BrandPage(props: PageProps<"/[lang]/brands/[slug]">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <BrandContent {...props} />
    </Suspense>
  );
}

async function BrandContent({ params, searchParams }: PageProps<"/[lang]/brands/[slug]">) {
  const { lang, t, href } = await getI18n();
  const [{ slug }, sp, catalog] = await Promise.all([params, searchParams, getCatalogFor(lang)]);
  const brand = catalog.brands.find((b) => b.slug === slug);
  if (!brand) notFound();
  const products = catalog.products.filter((p) => p.brand?.id === brand.id);

  return (
    <>
      <CatalogHeader
        title={brand.name}
        description={brand.description}
        crumbs={[{ label: t.common.home, href: href("/") }, { label: t.brands.title, href: href("/brands") }, { label: brand.name }]}
      />
      <CatalogView products={products} query={parseCatalogQuery(sp)} basePath={href(`/brands/${slug}`)} rawParams={toURLSearchParams(sp)} locked={["brands"]} />
    </>
  );
}
