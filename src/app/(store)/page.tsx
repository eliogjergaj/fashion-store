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
import { getBanners, getCatalog } from "@/lib/data/catalog";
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

export default async function HomePage() {
  const [{ products, categories, collections, brands }, banners] = await Promise.all([getCatalog(), getBanners()]);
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
  const catTiles = DEPARTMENT_TILES.map((t) => ({ ...t, cat: categories.find((c) => c.slug === t.slug) })).filter((t) => t.cat);

  const womenImage = banners.find((b) => b.placement === "menu_women")?.imageUrl ?? women[0]?.images[0]?.url ?? null;
  const menImage = banners.find((b) => b.placement === "menu_men")?.imageUrl ?? men[0]?.images[0]?.url ?? null;

  return (
    <>
      <h1 className="sr-only">{siteConfig.name} — veshje, këpucë dhe aksesorë premium</h1>
      <HeroSlider banners={hero} />

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-16 md:px-8 md:pt-24" aria-labelledby="new-arrivals">
          <SectionHeading id="new-arrivals" eyebrow="Sapo mbërritën" title="New Arrivals" href="/collections/new-in" />
          <ProductRail products={newArrivals} label="New Arrivals" />
        </section>
      )}

      {/* Featured Collections */}
      {featuredCollections.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="collections">
          <SectionHeading id="collections" eyebrow="Koleksionet" title="Featured Collections" align="center" />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {featuredCollections.map((c) => (
              <EditorialTile key={c.id} href={`/collections/${c.slug}`} image={c.imageUrl} title={c.title} eyebrow="Koleksion" cta="Zbulo" />
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="best-sellers">
          <SectionHeading id="best-sellers" eyebrow="Më të kërkuarat" title="Best Sellers" href="/collections/best-sellers" />
          <ProductRail products={bestSellers} label="Best Sellers" />
        </section>
      )}

      {/* Shop by Category */}
      {catTiles.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="categories">
          <SectionHeading id="categories" eyebrow="Kategoritë" title="Shop by Category" href="/collections/all" />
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
        { key: "women", title: "Women", eyebrow: "Koleksioni për femra", list: women, image: womenImage, href: "/collections/women" },
        { key: "men", title: "Men", eyebrow: "Koleksioni për meshkuj", list: men, image: menImage, href: "/collections/men" },
      ].map((g, gi) =>
        g.list.length > 0 ? (
          <section key={g.key} className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby={`edit-${g.key}`}>
            <div className={`grid gap-5 lg:grid-cols-2 lg:gap-8 ${gi % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <EditorialTile href={g.href} image={g.image} title={g.title} eyebrow={g.eyebrow} cta={`Bli ${g.title}`} aspect="aspect-[4/5] lg:aspect-auto lg:h-full" size="lg" sizes="(min-width:1024px) 50vw, 100vw" />
              <div>
                <div className="mb-6 flex items-end justify-between">
                  <h2 id={`edit-${g.key}`} className="display text-3xl md:text-[2.75rem]">
                    {g.title}
                  </h2>
                  <Link href={g.href} className="label link-underline pb-1">
                    Shiko të gjitha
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
          <SectionHeading id="brands" eyebrow="Markat" title="Featured Brands" href="/brands" linkLabel="Të gjitha markat" />
          <ul className="grid grid-cols-2 border-t border-l border-stone-200 sm:grid-cols-4">
            {featuredBrands.map((b) => (
              <li key={b.id} className="border-r border-b border-stone-200">
                <Link href={`/brands/${b.slug}`} className="group flex aspect-[2/1] flex-col items-center justify-center px-4 text-center transition-colors hover:bg-sand-light">
                  {b.logoUrl ? (
                    <Image src={b.logoUrl} alt={b.name} width={160} height={48} className="h-10 w-auto max-w-[70%] object-contain opacity-80 grayscale transition group-hover:opacity-100" />
                  ) : (
                    <span className="display text-xl tracking-[0.18em] uppercase md:text-2xl">{b.name}</span>
                  )}
                  <span className="label mt-3 text-[0.58rem] text-stone-500 opacity-0 transition-opacity group-hover:opacity-100">Shiko produktet</span>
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
                    {promo.ctaLabel ?? "Shiko ofertat"}
                  </ButtonLink>
                )}
              </div>
            </div>
          )}
          {sale.length > 0 && (
            <div className="mx-auto max-w-[1600px] px-5 pt-12 md:px-8 md:pt-16">
              {!promo && <SectionHeading id="sale" eyebrow="Oferta" title="Sale & Offers" href="/collections/sale" />}
              {promo && (
                <div className="mb-6 flex justify-end">
                  <Link href="/collections/sale" className="label link-underline">
                    Të gjitha ofertat
                  </Link>
                </div>
              )}
              <ProductRail products={sale} label="Produkte në ulje" />
            </div>
          )}
        </section>
      )}

      {/* Promotional Campaigns */}
      {campaigns.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="campaigns">
          <SectionHeading id="campaigns" eyebrow="Kampanjat" title="Të frymëzuara nga sezoni" align="center" />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {campaigns.map((c) => (
              <EditorialTile key={c.id} href={c.ctaHref ?? "/"} image={c.imageUrl} title={c.title} eyebrow={c.eyebrow} cta={c.ctaLabel} aspect="aspect-[4/5]" />
            ))}
          </div>
        </section>
      )}

      {/* How ordering works */}
      <section className="mx-auto max-w-[1600px] px-5 pt-20 md:px-8 md:pt-28" aria-labelledby="how">
        <div className="grid grid-cols-1 gap-10 bg-sand-light px-6 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:px-12 md:py-16">
          <div>
            <p className="label mb-3 text-stone-500">Si funksionon</p>
            <h2 id="how" className="display text-3xl md:text-4xl">
              Porosi e thjeshtë përmes WhatsApp
            </h2>
            <p className="mt-4 flex items-center gap-2 text-sm text-whatsapp">
              <WhatsAppIcon className="size-4" /> Pa regjistrim, pa pagesë online.
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-3">
            {[
              ["01", "Zgjidhni", "Shfletoni koleksionet, zgjidhni madhësinë, ngjyrën dhe sasinë."],
              ["02", "Dërgoni", "Klikoni “Porosit përmes WhatsApp” — mesazhi përgatitet automatikisht."],
              ["03", "Konfirmojmë", "Ne ju konfirmojmë disponueshmërinë, transportin dhe dorëzimin në bisedë."],
            ].map(([n, t, d]) => (
              <li key={n}>
                <p className="display text-4xl text-stone-400">{n}</p>
                <p className="label mt-3">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-2xl px-5 pt-20 text-center md:pt-28" aria-labelledby="newsletter">
        <p className="label mb-3 text-stone-500">Newsletter</p>
        <h2 id="newsletter" className="display text-3xl md:text-5xl">
          Bëhuni të parët që zbulojnë risitë
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-stone-500">Koleksione të reja, oferta ekskluzive dhe frymëzim stili — direkt në inbox. Opsionale dhe pa lidhje me porositë.</p>
        <div className="mx-auto mt-8 max-w-md text-left">
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
