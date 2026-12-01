"use client";

import { Check, Ruler, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { QuantityStepper } from "@/components/ui/quantity";
import { productUrl, WhatsAppOrderButton } from "@/components/cart/whatsapp-order-button";
import { WishlistButton } from "./wishlist-button";
import { buildCartLine, maxQtyFor, variantAvailable } from "@/lib/cart-line";
import { activeVariants, effectivePrice, formatPrice, uniqueColors, uniqueSizes } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function PurchasePanel({ product }: { product: Product }) {
  const { addToCart, openCart } = useStore();
  const { lang, t, href } = useI18n();
  const tp = t.product;
  const variants = activeVariants(product);
  const colors = uniqueColors(product);
  const sizes = uniqueSizes(product);
  const needsSize = sizes.length > 0;
  const needsColor = colors.length > 1;

  const firstAvailableColor = colors.find((c) => variants.some((v) => v.color === c.name && variantAvailable(product, v)))?.name ?? colors[0]?.name ?? null;
  const [color, setColor] = useState<string | null>(firstAvailableColor);
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const variant =
    variants.find((v) => (needsSize ? v.size === size : true) && (colors.length ? v.color === color : true)) ??
    (variants.length === 1 ? variants[0] : null);
  const available = variant ? variantAvailable(product, variant) : false;
  const max = variant ? Math.max(1, maxQtyFor(product, variant)) : 1;
  const quantity = Math.min(qty, max);

  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const missing = needsSize && !size ? tp.chooseSize : needsColor && !color ? tp.chooseColor : null;

  const handleAdd = () => {
    if (missing) {
      setError(missing);
      actionsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!variant || !available) {
      setError(tp.variantOut);
      return;
    }
    setError(null);
    addToCart(buildCartLine(product, variant, quantity), maxQtyFor(product, variant));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    openCart();
  };

  const stockLabel = (() => {
    if (product.isPreorder) return { text: product.preorderNote ? fmt(tp.preorderWith, { note: product.preorderNote }) : tp.preorder, tone: "text-ink" };
    if (!variant) {
      const any = variants.some((v) => v.stock > 0);
      return any ? { text: tp.inStock, tone: "text-whatsapp" } : { text: tp.outOfStock, tone: "text-sale" };
    }
    if (variant.stock <= 0) return { text: tp.variantOutOfStock, tone: "text-sale" };
    if (variant.stock <= product.lowStockThreshold) return { text: fmt(tp.onlyLeft, { n: variant.stock }), tone: "text-sale" };
    return { text: tp.inStock, tone: "text-whatsapp" };
  })();

  const whatsappItems = variant && available
    ? [{ name: product.name, brand: product.brand?.name ?? null, sku: variant.sku, size: variant.size, color: variant.color, quantity, unitPrice: effectivePrice(product), url: productUrl(product.slug, lang), isPreorder: product.isPreorder }]
    : [];

  return (
    <div>
      {product.brand && (
        <Link href={href(`/brands/${product.brand.slug}`)} className="label link-underline text-stone-500">
          {product.brand.name}
        </Link>
      )}
      <h1 className="display mt-3 text-3xl md:text-[2.6rem]">{product.name}</h1>
      <div className="mt-4">
        <Price price={product.price} salePrice={product.salePrice} size="lg" showPercent />
      </div>
      <p className="mt-1 text-xs text-stone-500">
        {tp.sku}: {variant?.sku ?? product.sku}
      </p>

      {/* Colour */}
      {colors.length > 0 && (
        <fieldset className="mt-8">
          <legend className="label mb-3">
            {tp.color}: <span className="font-normal normal-case tracking-normal text-stone-600">{color ?? "—"}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {colors.map((c) => {
              const anyStock = variants.some((v) => v.color === c.name && variantAvailable(product, v));
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setColor(c.name);
                    setError(null);
                  }}
                  aria-pressed={color === c.name}
                  aria-label={`${c.name}${anyStock ? "" : tp.colorSoldOut}`}
                  title={c.name}
                  className={`relative size-9 rounded-full border transition-shadow ${color === c.name ? "border-ink ring-1 ring-ink ring-offset-2" : "border-stone-300 hover:ring-1 hover:ring-stone-400 hover:ring-offset-2"} ${anyStock ? "" : "opacity-40"}`}
                  style={{ backgroundColor: c.hex ?? "#ddd" }}
                >
                  {!anyStock && <span className="absolute inset-0 m-auto h-px w-full rotate-45 bg-ink" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Size */}
      {needsSize && (
        <fieldset className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <legend className="label">
              {tp.size}: <span className="font-normal normal-case tracking-normal text-stone-600">{size ?? tp.choose}</span>
            </legend>
            <Link href={href("/info/size-guide")} className="flex items-center gap-1.5 text-xs text-stone-600 underline-offset-4 hover:underline">
              <Ruler className="size-3.5" strokeWidth={1.25} /> {tp.sizeGuide}
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {sizes.map((s) => {
              const v = variants.find((x) => x.size === s && (colors.length ? x.color === color : true));
              const ok = v ? variantAvailable(product, v) : false;
              const selected = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    setSize(s);
                    setError(null);
                  }}
                  aria-pressed={selected}
                  aria-label={`${fmt(tp.sizeLabel, { name: s })}${ok ? "" : tp.soldOutSuffix}`}
                  className={`h-12 border text-sm transition-colors disabled:cursor-not-allowed disabled:text-stone-400 disabled:line-through ${selected ? "border-ink bg-ink text-paper" : "border-stone-300 hover:border-ink"} ${error && !size ? "border-sale" : ""}`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <p className={`mt-6 flex items-center gap-2 text-sm ${stockLabel.tone}`}>
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> {stockLabel.text}
      </p>

      <div ref={actionsRef} className="mt-6 space-y-3">
        <div className="flex gap-2 sm:gap-3">
          <QuantityStepper value={quantity} max={max} onChange={setQty} />
          <Button size="md" className="min-w-0 flex-1 px-3 sm:px-6" onClick={handleAdd} disabled={Boolean(variant && !available) || (!variant && !missing)} aria-describedby={error ? "pdp-error" : undefined}>
            {added ? <Check className="size-4" strokeWidth={1.5} /> : <ShoppingBag className="size-4" strokeWidth={1.25} />}
            {added ? tp.added : product.isPreorder ? tp.addPreorder : tp.addToCart}
          </Button>
          <WishlistButton productId={product.id} name={product.name} className="flex size-12 shrink-0 items-center justify-center border border-stone-300 transition-colors hover:border-ink" />
        </div>
        {error && (
          <p id="pdp-error" className="text-sm text-sale" role="alert">
            {error}
          </p>
        )}
        <WhatsAppOrderButton
          items={whatsappItems}
          size="md"
          disabled={Boolean(missing) || !available}
          disabledReason={needsSize && !size ? tp.chooseSizeToOrder : needsColor && !color ? tp.chooseColorToOrder : tp.variantOut}
        />
        <p className="text-xs leading-relaxed text-stone-500">{tp.orderNote}</p>
      </div>

      {/* Mobile sticky bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-paper/95 px-4 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${showSticky ? "translate-y-0" : "translate-y-full"}`}
        aria-hidden={!showSticky}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs">{product.name}</p>
            <p className="text-sm font-medium">
              {formatPrice(effectivePrice(product))}
              {size && <span className="ml-2 text-xs font-normal text-stone-500">· {size}</span>}
            </p>
          </div>
          <Button size="sm" className="h-11" onClick={handleAdd} tabIndex={showSticky ? 0 : -1}>
            {tp.add}
          </Button>
          <WhatsAppOrderButton items={whatsappItems} size="md" label={t.whatsapp.short} className="w-auto [&_a]:h-11 [&_button]:h-11 [&_a]:px-4 [&_button]:px-4" disabled={Boolean(missing) || !available} showNotice={false} />
        </div>
      </div>
    </div>
  );
}
