import Image from "next/image";
import Link from "next/link";
import { HeroSlider } from "@/components/home/hero-slider";
import { EditorialTile } from "@/components/home/editorial-tile";
import { ProductRail } from "@/components/product/product-rail";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { WhatsAppIcon } from "@/components/ui/icons";
import type { Metadata } from "next";
import { getBannersFor, getCatalogFor } from "@/lib/data/catalog";
import { alternatesFor, fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { sortProducts } from "@/lib/catalog/query";
import { isInStock, isOnSale } from "@/lib/format";
import { siteConfig } from "@/lib/config";
import type { Product } from "@/lib/types";

const DEPARTMENT_TILES = [
  { slug: "dresses", href: "/collections/women?category=dresses" },
  { slug: "jackets", href: "/collections/all?category=jackets" },
  { slug: "shoes", href: "/collections/shoes" },
  { slug: "bags", href: "/collections/all?category=bags" },
  { slug: "t-shirts", href: "/collections/all?category=t-shirts" },
  { slug: "watches", href: "/collections/all?category=watches" },
];

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getI18n();
  return { alternates: alternatesFor(lang, "/") };
}

export default async function HomePage() {
  const { lang, t, href } = await getI18n();
  const h = t.home;
  const [{ products, categories, collections, brands }, banners] = await Promise.all([getCatalogFor(lang), getBannersFor(lang)]);
  const available = products.filter(isInStock);
  const take = (list: Product[], n = 10) => list.slice(0, n);

  const newArrivals = take(sortProducts(available.filter((p) => p.isNewArrival), "newest"));
  const bestSellers = take(sortProducts(available.filter((p) => p.isBestSeller), "featured"));
  const sale = take(sortProducts(available.filter(isOnSale), "featured"), 8);
  const women = take(sortProducts(available.filter((p) => p.gender === "women"), "featured"), 4);
  const men = take(sortProducts(available.filter((p) => p.gender === "men"), "featured"), 4);

  const hero = banners.filter((b) => b.placement === "hero");
  const promo = banners.find((b) => b.placement === "promo");
  const campaigns = banners.filter((b) => b.placement === "campaign").slice(0, 3);
  const featuredCollections = collections.filter((c) => c.isFeatured).slice(0, 3);
  const featuredBrands = brands.filter((b) => b.isFeatured).slice(0, 8);
  const catTiles = DEPARTMENT_TILES.map((d) => ({ ...d, href: href(d.href), cat: categories.find((c) => c.slug === d.slug) })).filter((d) => d.cat);

  const womenImage = banners.find((b) => b.placement === "menu_women")?.imageUrl ?? women[0]?.images[0]?.url ?? null;
  const menImage = banners.find((b) => b.placement === "menu_men")?.imageUrl ?? men[0]?.images[0]?.url ?? null;

  return (
    <>
      <h1 className="sr-only">{fmt(t.meta.homeHeading, { store: siteConfig.name })}</h1>
      <HeroSlider banners={hero} />

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-16 md:px-8 md:pt-24" aria-labelledby="new-arrivals">
          <SectionHeading id="new-arrivals" eyebrow={h.newArrivalsEyebrow} title={h.newArrivals} href={href("/collections/new-in")} />
          <ProductRail products={newArrivals} label={h.newArrivals} />
        </section>
      )}

      {/* Featured Collections */}
      {featuredCollections.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="collections">
          <SectionHeading id="collections" eyebrow={h.collectionsEyebrow} title={h.featuredCollections} align="center" />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {featuredCollections.map((c) => (
              <EditorialTile key={c.id} href={href(`/collections/${c.slug}`)} image={c.imageUrl} title={c.title} eyebrow={h.collection} cta={h.discover} />
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="best-sellers">
          <SectionHeading id="best-sellers" eyebrow={h.bestSellersEyebrow} title={h.bestSellers} href={href("/collections/best-sellers")} />
          <ProductRail products={bestSellers} label={h.bestSellers} />
        </section>
      )}

      {/* Shop by Category */}
      {catTiles.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="categories">
          <SectionHeading id="categories" eyebrow={h.categoriesEyebrow} title={h.shopByCategory} href={href("/collections/all")} />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {catTiles.map((t) => (
              <li key={t.slug}>
                <Link href={t.href} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-sand-light">
                    {t.cat!.imageUrl && (
                      <Image src={t.cat!.imageUrl} alt="" fill sizes="(min-width:1024px) 16vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-soft)] group-hover:scale-105" />
                    )}
                  </div>
                  <p className="label mt-3 flex items-center justify-between text-[0.66rem]">
                    <span className="link-underline">{t.cat!.name}</span>
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Women / Men */}
      {[
        { key: "women", title: h.women, eyebrow: h.womenEyebrow, list: women, image: womenImage, href: href("/collections/women") },
        { key: "men", title: h.men, eyebrow: h.menEyebrow, list: men, image: menImage, href: href("/collections/men") },
      ].map((g, gi) =>
        g.list.length > 0 ? (
          <section key={g.key} className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby={`edit-${g.key}`}>
            <div className={`grid gap-5 lg:grid-cols-2 lg:gap-8 ${gi % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <EditorialTile href={g.href} image={g.image} title={g.title} eyebrow={g.eyebrow} cta={fmt(h.shopGender, { name: g.title })} aspect="aspect-[4/5] lg:aspect-auto lg:h-full" size="lg" sizes="(min-width:1024px) 50vw, 100vw" />
              <div>
                <div className="mb-6 flex items-end justify-between">
                  <h2 id={`edit-${g.key}`} className="display text-3xl md:text-[2.75rem]">
                    {g.title}
                  </h2>
                  <Link href={g.href} className="label link-underline pb-1">
                    {t.common.viewAll}
                  </Link>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5">
                  {g.list.map((p) => (
                    <li key={p.id}>
                      <ProductCard product={p} sizes="(min-width:1024px) 25vw, 50vw" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : null,
      )}

      {/* Featured Brands */}
      {featuredBrands.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="brands">
          <SectionHeading id="brands" eyebrow={h.brandsEyebrow} title={h.featuredBrands} href={href("/brands")} linkLabel={h.allBrands} />
          <ul className="grid grid-cols-2 border-t border-l border-stone-200 sm:grid-cols-4">
            {featuredBrands.map((b) => (
              <li key={b.id} className="border-r border-b border-stone-200">
                <Link href={href(`/brands/${b.slug}`)} className="group flex aspect-[2/1] flex-col items-center justify-center px-4 text-center transition-colors hover:bg-sand-light">
                  {b.logoUrl ? (
                    <Image src={b.logoUrl} alt={b.name} width={160} height={48} className="h-10 w-auto max-w-[70%] object-contain opacity-80 grayscale transition group-hover:opacity-100" />
                  ) : (
                    <span className="display text-xl tracking-[0.18em] uppercase md:text-2xl">{b.name}</span>
                  )}
                  <span className="label mt-3 text-[0.58rem] text-stone-500 opacity-0 transition-opacity group-hover:opacity-100">{h.viewProducts}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sale & Offers */}
      {(promo || sale.length > 0) && (
        <section className="pt-20 md:pt-28" aria-labelledby="sale">
          {promo && (
            <div className="relative overflow-hidden bg-ink text-paper">
              {promo.imageUrl && (
                <Image src={promo.imageUrl} alt="" fill sizes="100vw" className="object-cover opacity-45" />
              )}
              <div className="relative mx-auto flex max-w-[1600px] flex-col items-start gap-6 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-12 md:py-28">
                <div className="max-w-xl">
                  {promo.eyebrow && <p className="label mb-4">{promo.eyebrow}</p>}
                  <h2 id="sale" className="display text-5xl md:text-7xl">
                    {promo.title}
                  </h2>
                  {promo.subtitle && <p className="mt-4 text-sm leading-relaxed text-paper/80 md:text-base">{promo.subtitle}</p>}
                </div>
                {promo.ctaHref && (
                  <ButtonLink href={promo.ctaHref} variant="light" size="lg">
                    {promo.ctaLabel ?? h.seeOffers}
                  </ButtonLink>
                )}
              </div>
            </div>
          )}
          {sale.length > 0 && (
            <div className="mx-auto max-w-[1600px] px-5 pt-12 md:px-8 md:pt-16">
              {!promo && <SectionHeading id="sale" eyebrow={h.offersEyebrow} title={h.saleAndOffers} href={href("/collections/sale")} />}
              {promo && (
                <div className="mb-6 flex justify-end">
                  <Link href={href("/collections/sale")} className="label link-underline">
                    {h.allOffers}
                  </Link>
                </div>
              )}
              <ProductRail products={sale} label={h.saleRail} />
            </div>
          )}
        </section>
      )}

      {/* Promotional Campaigns */}
      {campaigns.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="campaigns">
          <SectionHeading id="campaigns" eyebrow={h.campaignsEyebrow} title={h.campaignsTitle} align="center" />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {campaigns.map((c) => (
              <EditorialTile key={c.id} href={c.ctaHref ?? href("/")} image={c.imageUrl} title={c.title} eyebrow={c.eyebrow} cta={c.ctaLabel} aspect="aspect-[4/5]" />
            ))}
          </div>
        </section>
      )}

      {/* How ordering works */}
      <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="how">
        <div className="grid grid-cols-1 gap-10 bg-sand-light px-6 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:px-12 md:py-16">
          <div>
            <p className="label mb-3 text-stone-500">{h.howEyebrow}</p>
            <h2 id="how" className="display text-3xl md:text-4xl">
              {h.howTitle}
            </h2>
            <p className="mt-4 flex items-center gap-2 text-sm text-whatsapp">
              <WhatsAppIcon className="size-4" /> {h.howNote}
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-3">
            {h.steps.map((step, i) => (
              <li key={step.title}>
                <p className="display text-4xl text-stone-400">{String(i + 1).padStart(2, "0")}</p>
                <p className="label mt-3">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-2xl px-5 pt-20 text-center md:pt-28" aria-labelledby="newsletter">
        <p className="label mb-3 text-stone-500">{h.newsletterEyebrow}</p>
        <h2 id="newsletter" className="display text-3xl md:text-5xl">
          {h.newsletterTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-stone-500">{h.newsletterText}</p>
        <div className="mx-auto mt-8 max-w-md text-left">
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
