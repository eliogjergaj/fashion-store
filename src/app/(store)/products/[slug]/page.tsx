import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MessageCircle, RotateCcw, Truck } from "lucide-react";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductRail } from "@/components/product/product-rail";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCatalog, getProductBySlug, relatedProducts } from "@/lib/data/catalog";
import { effectivePrice, genderLabels, isInStock } from "@/lib/format";
import { siteConfig } from "@/lib/config";
import type { Product } from "@/lib/types";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  const slugs = products.slice(0, 50).map((p) => ({ slug: p.slug }));
  // Cache Components requires at least one entry; unknown slugs render on demand.
  return slugs.length ? slugs : [{ slug: "__placeholder" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produkti nuk u gjet", robots: { index: false } };
  const description = product.description.slice(0, 155) || `${product.name} nga ${product.brand?.name ?? siteConfig.name}.`;
  const image = product.images[0]?.url;
  return {
    title: `${product.name}${product.brand ? ` — ${product.brand.name}` : ""}`,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: `/products/${product.slug}`,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent {...props} />
    </Suspense>
  );
}

async function ProductContent({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, { products }] = await Promise.all([getProductBySlug(slug), getCatalog()]);
  if (!product) notFound();
  const related = relatedProducts(product, products.filter(isInStock));
  const genderHref = product.gender === "unisex" ? "/collections/all" : `/collections/${product.gender}`;

  return (
    <>
      <ProductJsonLd product={product} />
      <div className="mx-auto max-w-[1600px] px-0 pt-0 md:px-8 md:pt-8">
        <nav aria-label="Breadcrumb" className="hidden px-5 pb-6 md:block md:px-0">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <li>
              <Link href="/" className="link-underline hover:text-ink">Faqja Kryesore</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={genderHref} className="link-underline hover:text-ink">{product.gender === "unisex" ? "Shop" : genderLabels[product.gender]}</Link>
            </li>
            {product.category && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`${genderHref}?category=${product.category.slug}`} className="link-underline hover:text-ink">{product.category.name}</Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />
          <div className="px-5 md:px-0 lg:sticky lg:top-36 lg:self-start">
            <PurchasePanel product={product} />

            <div className="mt-10 grid grid-cols-3 gap-3 border-y border-stone-200 py-6 text-center text-[0.68rem] leading-snug text-ink-soft">
              <div className="flex flex-col items-center gap-2">
                <Truck className="size-5" strokeWidth={1} />
                Dërgesa {siteConfig.shipping.deliveryDays}
              </div>
              <div className="flex flex-col items-center gap-2">
                <RotateCcw className="size-5" strokeWidth={1} />
                Kthim brenda {siteConfig.shipping.returnDays} ditëve
              </div>
              <div className="flex flex-col items-center gap-2">
                <MessageCircle className="size-5" strokeWidth={1} />
                Konfirmim personal në WhatsApp
              </div>
            </div>

            <div className="divide-y divide-stone-200 border-b border-stone-200">
              <Accordion title="Përshkrimi" defaultOpen>
                <p className="whitespace-pre-line">{product.description}</p>
              </Accordion>
              <Accordion title="Detajet">
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 break-words">
                  <dt className="text-stone-500">SKU</dt>
                  <dd>{product.sku}</dd>
                  {product.brand && (
                    <>
                      <dt className="text-stone-500">Marka</dt>
                      <dd>{product.brand.name}</dd>
                    </>
                  )}
                  {product.category && (
                    <>
                      <dt className="text-stone-500">Kategoria</dt>
                      <dd>{product.category.name}</dd>
                    </>
                  )}
                  <dt className="text-stone-500">Gjinia</dt>
                  <dd>{genderLabels[product.gender]}</dd>
                </dl>
              </Accordion>
              <Accordion title="Transporti & dorëzimi">
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>Dërgesa brenda {siteConfig.shipping.deliveryDays} pas konfirmimit të porosisë në WhatsApp.</li>
                  <li>Transport falas për porositë mbi €{siteConfig.shipping.freeThreshold}.</li>
                  <li>Mënyra e pagesës dhe detajet e dorëzimit konfirmohen në bisedën WhatsApp.</li>
                  {product.isPreorder && <li>Artikujt preorder dërgohen sapo të mbërrijnë në magazinë.</li>}
                </ul>
                <Link href="/info/shipping" className="mt-3 inline-block underline underline-offset-4">Më shumë për transportin</Link>
              </Accordion>
              <Accordion title="Kthimet & ndërrimet">
                <p>
                  Mund ta ktheni ose ndërroni artikullin brenda {siteConfig.shipping.returnDays} ditëve, i papërdorur dhe me etiketat origjinale. Na shkruani në WhatsApp për të nisur procesin.
                </p>
                <Link href="/info/returns" className="mt-3 inline-block underline underline-offset-4">Politika e kthimeve</Link>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="related">
          <SectionHeading id="related" eyebrow="Mund t'ju pëlqejë" title="Produkte të ngjashme" href={product.category ? `/collections/all?category=${product.category.slug}` : undefined} />
          <ProductRail products={related} label="Produkte të ngjashme" />
        </section>
      )}
    </>
  );
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group py-5" open={defaultOpen}>
      <summary className="flex list-none items-center justify-between">
        <span className="label">{title}</span>
        <span className="relative size-3" aria-hidden="true">
          <span className="absolute top-1/2 left-0 h-px w-3 bg-ink" />
          <span className="absolute top-0 left-1/2 h-3 w-px bg-ink transition-transform duration-300 group-open:scale-y-0" />
        </span>
      </summary>
      <div className="pt-4 text-sm leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}

function ProductJsonLd({ product }: { product: Product }) {
  const url = `${siteConfig.url}/products/${product.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images.map((i) => i.url),
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category?.name,
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: siteConfig.currency,
      price: effectivePrice(product).toFixed(2),
      availability: product.isPreorder
        ? "https://schema.org/PreOrder"
        : isInStock(product)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: siteConfig.name },
    },
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so product text can never break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1600px] animate-pulse grid-cols-1 gap-8 px-5 pt-8 md:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16" aria-busy="true" aria-label="Duke ngarkuar produktin">
      <div className="aspect-[3/4] bg-stone-100" />
      <div className="space-y-4 pt-4">
        <div className="h-3 w-24 bg-stone-100" />
        <div className="h-10 w-3/4 bg-stone-100" />
        <div className="h-5 w-28 bg-stone-100" />
        <div className="mt-10 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 bg-stone-100" />
          ))}
        </div>
        <div className="mt-6 h-12 bg-stone-100" />
        <div className="h-12 bg-stone-100" />
      </div>
    </div>
  );
}
