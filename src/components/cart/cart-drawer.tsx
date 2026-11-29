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

export function CartDrawer() {
  const { cartOpen, closeCart, cartCount } = useStore();
  const { lines, orderable, subtotal, units, loading, verified } = useResolvedCart(cartOpen);
  const remaining = siteConfig.shipping.freeThreshold - subtotal;

  return (
    <Drawer
      open={cartOpen}
      onClose={closeCart}
      title={`Shporta (${cartCount})`}
      labelledById="cart-drawer-title"
      footer={
        lines.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="label">Nëntotali</span>
              <span className="text-base tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs leading-relaxed text-stone-500">
              Transporti dhe disponueshmëria konfirmohen në WhatsApp. Artikujt nuk rezervohen derisa porosia të konfirmohet.
            </p>
            <WhatsAppOrderButton
              items={orderable.map((l) => ({
                name: l.snapshot.name,
                brand: l.snapshot.brand,
                sku: l.snapshot.sku,
                size: l.snapshot.size,
                color: l.snapshot.color,
                quantity: l.orderQty,
                unitPrice: l.unitPrice,
                url: productUrl(l.snapshot.slug),
                isPreorder: l.fresh?.isPreorder,
              }))}
              disabled={!verified || units === 0}
              disabledReason={loading || !verified ? "Duke kontrolluar çmimet dhe stokun…" : "Asnjë artikull i disponueshëm për porosi."}
            />
            <ButtonLink href="/cart" variant="outline" size="md" className="w-full" onClick={closeCart}>
              Shiko shportën
            </ButtonLink>
          </div>
        ) : null
      }
    >
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
          <ShoppingBag className="size-10 text-stone-300" strokeWidth={1} />
          <p className="display mt-6 text-2xl">Shporta juaj është bosh</p>
          <p className="mt-2 text-sm text-stone-500">Zbuloni koleksionet tona dhe shtoni artikujt që ju pëlqejnë.</p>
          <ButtonLink href="/collections/new-in" className="mt-8" onClick={closeCart}>
            Bli tani
          </ButtonLink>
        </div>
      ) : (
        <div className="px-5 py-5 md:px-6">
          {remaining > 0 ? (
            <div className="mb-6">
              <p className="text-xs text-ink-soft">
                Shtoni edhe <strong className="font-medium">{formatPrice(remaining)}</strong> për transport falas.
              </p>
              <div className="mt-2 h-px bg-stone-200">
                <div className="h-px bg-ink transition-[width] duration-500" style={{ width: `${Math.min(100, (subtotal / siteConfig.shipping.freeThreshold) * 100)}%` }} />
              </div>
            </div>
          ) : (
            <p className="mb-6 text-xs text-ink-soft">Porosia juaj kualifikohet për transport falas.</p>
          )}
          <ul className={`space-y-6 transition-opacity ${loading ? "opacity-70" : ""}`}>
            {lines.map((line) => (
              <CartLineItem key={line.variantId} line={line} onNavigate={closeCart} />
            ))}
          </ul>
          <Link href="/collections/all" onClick={closeCart} className="label link-underline mt-8 inline-block">
            Vazhdo blerjen
          </Link>
        </div>
      )}
    </Drawer>
  );
}
