"use client";

import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/providers/store-provider";
import { CartLineItem } from "@/components/cart/cart-line";
import { useResolvedCart } from "@/components/cart/use-resolved-cart";
import { productUrl, WhatsAppOrderButton } from "@/components/cart/whatsapp-order-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/config";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt, plural } from "@/lib/i18n/config";

export function CartPageClient() {
  const { clearCart } = useStore();
  const { lang, t, href } = useI18n();
  const c = t.cart;
  const { lines, orderable, subtotal, units, loading, verified, hydrated } = useResolvedCart(true);
  const [opened, setOpened] = useState(false);
  const unavailable = lines.filter((l) => !l.orderable);

  if (!hydrated) {
    return <div className="mx-auto min-h-[50vh] max-w-[1400px] animate-pulse px-5 pt-12 md:px-8" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center md:py-32">
        <ShoppingBag className="size-12 text-stone-300" strokeWidth={1} />
        <h1 className="display mt-8 text-4xl">{c.empty}</h1>
        <p className="mt-3 text-sm text-stone-500">{c.emptyPageText}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href={href("/collections/new-in")}>{c.newIn}</ButtonLink>
          <ButtonLink href={href("/wishlist")} variant="outline">
            {t.common.wishlist}
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 md:px-8 md:pt-12">
      <h1 className="display text-4xl md:text-6xl">{c.title}</h1>
      <p className="mt-2 text-sm text-stone-500">{plural(units, c.itemsOne, c.itemsOther)}</p>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <section aria-label={c.items}>
          <div className="label hidden grid-cols-[1fr_auto] border-b border-stone-200 pb-3 text-stone-500 md:grid">
            <span>{c.product}</span>
            <span>{c.total}</span>
          </div>
          <ul className={`divide-y divide-stone-200 transition-opacity ${loading ? "opacity-70" : ""}`}>
            {lines.map((line) => (
              <CartLineItem key={line.variantId} line={line} large className="py-6" />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6">
            <Link href={href("/collections/all")} className="label link-underline">
              {c.continueBack}
            </Link>
            <button
              onClick={() => {
                if (window.confirm(c.confirmClear)) clearCart();
              }}
              className="flex items-center gap-2 text-xs text-stone-500 transition-colors hover:text-sale"
            >
              <Trash2 className="size-3.5" strokeWidth={1.25} /> {c.clear}
            </button>
          </div>
        </section>

        <aside className="lg:sticky lg:top-36 lg:self-start" aria-label={c.summaryAria}>
          <div className="bg-sand-light p-6 md:p-8">
            <h2 className="label mb-6">{c.summary}</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>{fmt(c.subtotalItems, { n: units })}</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>{c.shipping}</dt>
                <dd>{subtotal >= siteConfig.shipping.freeThreshold ? c.free : c.shippingConfirmed}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-300 pt-4 text-base">
                <dt className="font-medium">{c.productsTotal}</dt>
                <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
            </dl>

            {unavailable.length > 0 && (
              <p className="mt-4 text-xs text-sale">
                {fmt(c.unavailable, { n: unavailable.length })}
              </p>
            )}

            <div className="mt-6">
              <WhatsAppOrderButton
                items={orderable.map((l) => ({
                  name: l.snapshot.name,
                  brand: l.snapshot.brand,
                  sku: l.snapshot.sku,
                  size: l.snapshot.size,
                  color: l.snapshot.color,
                  quantity: l.orderQty,
                  unitPrice: l.unitPrice,
                  url: productUrl(l.snapshot.slug, lang),
                  isPreorder: l.fresh?.isPreorder,
                }))}
                disabled={!verified || units === 0}
                disabledReason={loading || !verified ? c.checking : c.noneAvailable}
                onOpened={() => setOpened(true)}
                showNotice={false}
              />
            </div>

            {opened ? (
              <div className="mt-4 space-y-3 border border-stone-300 bg-paper p-4 text-xs leading-relaxed" role="status">
                <p>
                  <strong className="font-medium">{c.openedTitle}</strong> {c.openedText}
                </p>
                <p className="text-stone-500">{c.keptNote}</p>
                <Button variant="outline" size="sm" onClick={clearCart}>
                  {c.sentClear}
                </Button>
              </div>
            ) : (
              <ul className="mt-6 space-y-2 text-xs leading-relaxed text-stone-600">
                {c.info.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
