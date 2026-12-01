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

export function CartPageClient() {
  const { clearCart } = useStore();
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
        <h1 className="display mt-8 text-4xl">Shporta juaj është bosh</h1>
        <p className="mt-3 text-sm text-stone-500">Shtoni produkte në shportë dhe porositni me një klik përmes WhatsApp.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/collections/new-in">New In</ButtonLink>
          <ButtonLink href="/wishlist" variant="outline">
            Të preferuarat
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 md:px-8 md:pt-12">
      <h1 className="display text-4xl md:text-6xl">Shporta</h1>
      <p className="mt-2 text-sm text-stone-500">
        {units} {units === 1 ? "artikull" : "artikuj"} për porosi
      </p>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <section aria-label="Artikujt në shportë">
          <div className="label hidden grid-cols-[1fr_auto] border-b border-stone-200 pb-3 text-stone-500 md:grid">
            <span>Produkti</span>
            <span>Totali</span>
          </div>
          <ul className={`divide-y divide-stone-200 transition-opacity ${loading ? "opacity-70" : ""}`}>
            {lines.map((line) => (
              <CartLineItem key={line.variantId} line={line} large className="py-6" />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6">
            <Link href="/collections/all" className="label link-underline">
              ← Vazhdo blerjen
            </Link>
            <button
              onClick={() => {
                if (window.confirm("Të fshihen të gjithë artikujt nga shporta?")) clearCart();
              }}
              className="flex items-center gap-2 text-xs text-stone-500 transition-colors hover:text-sale"
            >
              <Trash2 className="size-3.5" strokeWidth={1.25} /> Pastro shportën
            </button>
          </div>
        </section>

        <aside className="lg:sticky lg:top-36 lg:self-start" aria-label="Përmbledhja e porosisë">
          <div className="bg-sand-light p-6 md:p-8">
            <h2 className="label mb-6">Përmbledhja</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>Nëntotali ({units} artikuj)</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Transporti</dt>
                <dd>{subtotal >= siteConfig.shipping.freeThreshold ? "Falas" : "Konfirmohet në WhatsApp"}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-300 pt-4 text-base">
                <dt className="font-medium">Totali i produkteve</dt>
                <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
            </dl>

            {unavailable.length > 0 && (
              <p className="mt-4 text-xs text-sale">
                {unavailable.length} artikull(j) nuk janë të disponueshëm dhe nuk do të përfshihen në mesazh.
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
                  url: productUrl(l.snapshot.slug),
                  isPreorder: l.fresh?.isPreorder,
                }))}
                disabled={!verified || units === 0}
                disabledReason={loading || !verified ? "Duke kontrolluar çmimet dhe stokun…" : "Asnjë artikull i disponueshëm për porosi."}
                onOpened={() => setOpened(true)}
                showNotice={false}
              />
            </div>

            {opened ? (
              <div className="mt-4 space-y-3 border border-stone-300 bg-paper p-4 text-xs leading-relaxed" role="status">
                <p>
                  <strong className="font-medium">WhatsApp u hap.</strong> Porosia nuk është dërguar ende — shtypni “Dërgo” në WhatsApp. Ne do t’ju konfirmojmë
                  disponueshmërinë, koston e transportit dhe dorëzimin.
                </p>
                <p className="text-stone-500">Shporta mbetet e ruajtur. Pasi ta keni dërguar mesazhin, mund ta pastroni.</p>
                <Button variant="outline" size="sm" onClick={clearCart}>
                  E dërgova — pastro shportën
                </Button>
              </div>
            ) : (
              <ul className="mt-6 space-y-2 text-xs leading-relaxed text-stone-600">
                <li>• Hapet WhatsApp me detajet e porosisë të përgatitura automatikisht.</li>
                <li>• Ju e dërgoni mesazhin dhe ne ju konfirmojmë porosinë personalisht.</li>
                <li>• Nuk kërkohet llogari, adresë apo pagesë online në këtë faqe.</li>
                <li>• Artikujt nuk rezervohen derisa porosia të konfirmohet.</li>
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
