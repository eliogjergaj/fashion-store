"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { Drawer } from "@/components/ui/drawer";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/config";
import { CartLineItem } from "./cart-line";
import { useResolvedCart } from "./use-resolved-cart";
import { productUrl, WhatsAppOrderButton } from "./whatsapp-order-button";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function CartDrawer() {
  const { cartOpen, closeCart, cartCount } = useStore();
  const { lang, t, href } = useI18n();
  const c = t.cart;
  const { lines, orderable, subtotal, units, loading, verified } = useResolvedCart(cartOpen);
  const remaining = siteConfig.shipping.freeThreshold - subtotal;

  return (
    <Drawer
      open={cartOpen}
      onClose={closeCart}
      title={fmt(c.drawerTitle, { n: cartCount })}
      labelledById="cart-drawer-title"
      footer={
        lines.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="label">{c.subtotal}</span>
              <span className="text-base tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs leading-relaxed text-stone-500">{c.disclaimer}</p>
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
            />
            <ButtonLink href={href("/cart")} variant="outline" size="md" className="w-full" onClick={closeCart}>
              {c.viewCart}
            </ButtonLink>
          </div>
        ) : null
      }
    >
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
          <ShoppingBag className="size-10 text-stone-300" strokeWidth={1} />
          <p className="display mt-6 text-2xl">{c.empty}</p>
          <p className="mt-2 text-sm text-stone-500">{c.emptyText}</p>
          <ButtonLink href={href("/collections/new-in")} className="mt-8" onClick={closeCart}>
            {c.shopNow}
          </ButtonLink>
        </div>
      ) : (
        <div className="px-5 py-5 md:px-6">
          {remaining > 0 ? (
            <div className="mb-6">
              <p className="text-xs text-ink-soft">{fmt(c.freeShippingLeft, { amount: formatPrice(remaining) })}</p>
              <div className="mt-2 h-px bg-stone-200">
                <div className="h-px bg-ink transition-[width] duration-500" style={{ width: `${Math.min(100, (subtotal / siteConfig.shipping.freeThreshold) * 100)}%` }} />
              </div>
            </div>
          ) : (
            <p className="mb-6 text-xs text-ink-soft">{c.freeShippingOk}</p>
          )}
          <ul className={`space-y-6 transition-opacity ${loading ? "opacity-70" : ""}`}>
            {lines.map((line) => (
              <CartLineItem key={line.variantId} line={line} onNavigate={closeCart} />
            ))}
          </ul>
          <Link href={href("/collections/all")} onClick={closeCart} className="label link-underline mt-8 inline-block">
            {c.continue}
          </Link>
        </div>
      )}
    </Drawer>
  );
}
