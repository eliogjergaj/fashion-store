"use client";

import Link from "next/link";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/providers/store-provider";
import { ProductImage } from "@/components/ui/product-image";
import { Price } from "@/components/ui/price";
import { buildCartLine, maxQtyFor, variantAvailable } from "@/lib/cart-line";
import { activeVariants, isInStock, uniqueColors } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductBadges } from "./badges";
import { WishlistButton } from "./wishlist-button";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function ProductCard({ product, priority = false, sizes }: { product: Product; /** Above-the-fold: load eagerly. */ priority?: boolean; sizes?: string }) {
  const { addToCart, openCart } = useStore();
  const { t, href: lhref } = useI18n();
  const tp = t.product;
  const [quickOpen, setQuickOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const colors = uniqueColors(product);
  const [color, setColor] = useState<string | null>(colors[0]?.name ?? null);

  const variants = activeVariants(product);
  const primary = product.images[0];
  const secondary = product.images[1];
  const href = lhref(`/products/${product.slug}`);
  const inStock = isInStock(product);
  const forColor = variants.filter((v) => !color || v.color === color);
  const singleVariant = variants.length === 1 ? variants[0] : null;

  const add = (variantId: string) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v || !variantAvailable(product, v)) return;
    addToCart(buildCartLine(product, v, 1), maxQtyFor(product, v));
    setAdded(true);
    setQuickOpen(false);
    setTimeout(() => setAdded(false), 1600);
    openCart();
  };

  const onQuick = () => {
    if (singleVariant) add(singleVariant.id);
    else setQuickOpen(true);
  };

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-sand-light">
        <Link href={href} className="absolute inset-0" tabIndex={-1} aria-hidden="true">
          <ProductImage
            src={primary?.url}
            alt={primary?.alt ?? product.name}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes={sizes ?? "(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"}
            className={`object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-soft)] ${secondary ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"} ${!inStock ? "opacity-70" : ""}`}
          />
          {secondary && (
            <ProductImage
              src={secondary.url}
              alt=""
              fill
              sizes={sizes ?? "(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"}
              className="scale-[1.03] object-cover opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-soft)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}
        </Link>

        <ProductBadges product={product} className="absolute top-2.5 left-2.5 md:top-3 md:left-3" />

        <WishlistButton
          productId={product.id}
          name={product.name}
          className="absolute top-1.5 right-1.5 flex size-9 items-center justify-center rounded-full bg-paper/0 text-ink transition-colors hover:bg-paper/80 md:top-2 md:right-2"
        />

        {inStock && !quickOpen && (
          <>
            {/* Desktop hover bar */}
            <button
              type="button"
              onClick={onQuick}
              className="label absolute inset-x-3 bottom-3 hidden h-10 translate-y-2 items-center justify-center bg-paper/95 text-[0.62rem] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-ink hover:text-paper focus-visible:translate-y-0 focus-visible:opacity-100 md:flex"
            >
              {added ? tp.addedShort : tp.quickAdd}
            </button>
            {/* Touch button */}
            <button
              type="button"
              onClick={onQuick}
              aria-label={fmt(tp.quickAddAria, { name: product.name })}
              className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-paper/95 md:hidden"
            >
              <Plus className="size-4" strokeWidth={1.5} />
            </button>
          </>
        )}

        {quickOpen && (
          <div className="absolute inset-x-0 bottom-0 animate-rise bg-paper/97 p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] md:p-4" role="dialog" aria-label={fmt(tp.chooseVariantFor, { name: product.name })}>
            <div className="mb-2 flex items-center justify-between">
              <p className="label text-[0.6rem]">{forColor.some((v) => v.size) ? tp.chooseSizeShort : tp.chooseVariant}</p>
              <button onClick={() => setQuickOpen(false)} aria-label={t.common.close} className="-m-1 p-1">
                <X className="size-3.5" strokeWidth={1.5} />
              </button>
            </div>
            {colors.length > 1 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    aria-pressed={color === c.name}
                    title={c.name}
                    aria-label={fmt(tp.colorAria, { name: c.name })}
                    className={`size-6 rounded-full border ${color === c.name ? "border-ink ring-1 ring-ink ring-offset-2" : "border-stone-300"}`}
                    style={{ backgroundColor: c.hex ?? "#ccc" }}
                  />
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {forColor.map((v) => {
                const ok = variantAvailable(product, v);
                return (
                  <button
                    key={v.id}
                    disabled={!ok}
                    onClick={() => add(v.id)}
                    className="min-w-10 border border-stone-300 px-2 py-1.5 text-xs transition-colors hover:border-ink hover:bg-ink hover:text-paper disabled:line-through disabled:opacity-35 disabled:hover:border-stone-300 disabled:hover:bg-transparent disabled:hover:text-ink"
                  >
                    {v.size ?? v.color ?? tp.oneSize}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1 md:mt-4">
        {product.brand && <p className="label text-[0.6rem] text-stone-500">{product.brand.name}</p>}
        <h3 className="text-[0.8125rem] leading-snug">
          <Link href={href} className="link-underline">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} salePrice={product.salePrice} />
        {colors.length > 1 && (
          <ul className="mt-1 flex gap-1" aria-label={tp.availableColors}>
            {colors.slice(0, 5).map((c) => (
              <li key={c.name} title={c.name} className="size-2.5 rounded-full border border-stone-300" style={{ backgroundColor: c.hex ?? "#ccc" }}>
                <span className="sr-only">{c.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
