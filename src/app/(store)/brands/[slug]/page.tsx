import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader, CatalogSkeleton, CatalogView, toURLSearchParams } from "@/components/catalog/catalog-view";
import { getCatalog } from "@/lib/data/catalog";
import { parseCatalogQuery } from "@/lib/catalog/query";

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const brand = (await getCatalog()).brands.find((b) => b.slug === slug);
  if (!brand) return { title: "Nuk u gjet" };
  return {
    title: brand.name,
    description: brand.description ?? `Produktet e markës ${brand.name}.`,
    alternates: { canonical: `/brands/${slug}` },
  };
}

export default function BrandPage(props: PageProps<"/brands/[slug]">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <BrandContent {...props} />
    </Suspense>
  );
}

async function BrandContent({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const [{ slug }, sp, catalog] = await Promise.all([params, searchParams, getCatalog()]);
  const brand = catalog.brands.find((b) => b.slug === slug);
  if (!brand) notFound();
  const products = catalog.products.filter((p) => p.brand?.id === brand.id);

  return (
    <>
      <CatalogHeader title={brand.name} description={brand.description} crumbs={[{ label: "Faqja Kryesore", href: "/" }, { label: "Markat", href: "/brands" }, { label: brand.name }]} />
      <CatalogView products={products} query={parseCatalogQuery(sp)} basePath={`/brands/${slug}`} rawParams={toURLSearchParams(sp)} locked={["brands"]} />
    </>
  );
}
