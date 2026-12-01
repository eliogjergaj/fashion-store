"use client";

import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getProductsByIds } from "@/app/actions/storefront";
import { useStore } from "@/components/providers/store-provider";
import { ProductImage } from "@/components/ui/product-image";
import { Price } from "@/components/ui/price";
import { ButtonLink } from "@/components/ui/button";
import { buildCartLine, maxQtyFor, variantAvailable } from "@/lib/cart-line";
import { activeVariants, isInStock } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function WishlistClient() {
  const { wishlist, hydrated, removeFromWishlist } = useStore();
  const { lang, t, href } = useI18n();
  const w = t.wishlist;
  const [products, setProducts] = useState<Product[] | null>(null);
  const key = wishlist.join(",");

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    getProductsByIds(key ? key.split(",") : [], lang)
      .then((p) => !cancelled && setProducts(p))
      .catch(() => !cancelled && setProducts([]));
    return () => {
      cancelled = true;
    };
  }, [key, hydrated, lang]);

  // Drop ids of products that no longer exist.
  useEffect(() => {
    if (!products) return;
    const found = new Set(products.map((p) => p.id));
    key.split(",").filter(Boolean).forEach((id) => !found.has(id) && removeFromWishlist(id));
  }, [products, key, removeFromWishlist]);

  const ordered = products ? (wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[]) : null;

  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-8 md:px-8 md:pt-12">
      <h1 className="display text-4xl md:text-6xl">{w.title}</h1>
      <p className="mt-2 text-sm text-stone-500">{w.note}</p>

      {!hydrated || ordered === null ? (
        <div className="mt-10 grid animate-pulse grid-cols-2 gap-5 md:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-stone-100" />
          ))}
        </div>
      ) : ordered.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <Heart className="size-10 text-stone-300" strokeWidth={1} />
          <p className="display mt-6 text-3xl">{w.empty}</p>
          <p className="mt-2 text-sm text-stone-500">{w.emptyText}</p>
          <ButtonLink href={href("/collections/new-in")} className="mt-8">
            {w.discover}
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
          {ordered.map((p) => (
            <WishlistItem key={p.id} product={p} onRemove={() => removeFromWishlist(p.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function WishlistItem({ product, onRemove }: { product: Product; onRemove: () => void }) {
  const { addToCart, openCart } = useStore();
  const { t, href } = useI18n();
  const w = t.wishlist;
  const variants = activeVariants(product).filter((v) => variantAvailable(product, v));
  const [variantId, setVariantId] = useState<string>(variants.length === 1 ? variants[0].id : "");
  const [error, setError] = useState<string | null>(null);
  const inStock = isInStock(product);

  const moveToCart = () => {
    const v = variants.find((x) => x.id === variantId);
    if (!v) {
      setError(w.chooseVariant);
      return;
    }
    addToCart(buildCartLine(product, v, 1), maxQtyFor(product, v));
    onRemove();
    openCart();
  };

  return (
    <li className="flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-sand-light">
        <Link href={href(`/products/${product.slug}`)}>
          <ProductImage src={product.images[0]?.url} alt={product.name} fill sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover" />
        </Link>
        <button onClick={onRemove} className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-paper/90" aria-label={fmt(w.remove, { name: product.name })}>
          <X className="size-4" strokeWidth={1.25} />
        </button>
      </div>
      {product.brand && <p className="label mt-3 text-[0.6rem] text-stone-500">{product.brand.name}</p>}
      <Link href={href(`/products/${product.slug}`)} className="link-underline mt-1 text-[0.8125rem]">
        {product.name}
      </Link>
      <div className="mt-1">
        <Price price={product.price} salePrice={product.salePrice} />
      </div>
      {inStock ? (
        <div className="mt-3 space-y-2">
          {variants.length > 1 && (
            <select
              value={variantId}
              onChange={(e) => {
                setVariantId(e.target.value);
                setError(null);
              }}
              className="input py-2 text-xs"
              aria-label={fmt(w.variantFor, { name: product.name })}
            >
              <option value="">{w.choosePlaceholder}</option>
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {[v.size, v.color].filter(Boolean).join(" · ")}
                </option>
              ))}
            </select>
          )}
          <button onClick={moveToCart} className="label h-10 w-full border border-ink text-[0.62rem] transition-colors hover:bg-ink hover:text-paper">
            {w.addToCart}
          </button>
          {error && <p className="text-xs text-sale">{error}</p>}
        </div>
      ) : (
        <p className="mt-3 text-xs text-sale">{w.outOfStock}</p>
      )}
    </li>
  );
}
