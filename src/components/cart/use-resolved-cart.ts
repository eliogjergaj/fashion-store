"use client";

import { useEffect, useMemo, useState } from "react";
import { refreshCart, type FreshLine } from "@/app/actions/storefront";
import { useStore } from "@/components/providers/store-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";
import type { CartLine } from "@/lib/types";

export interface ViewLine extends CartLine {
  fresh: FreshLine | null;
  /** false when the product/variant no longer exists or is out of stock. */
  orderable: boolean;
  /** Quantity that can actually be ordered (capped by stock unless preorder). */
  orderQty: number;
  unitPrice: number;
  compareAtPrice: number | null;
  issue: string | null;
}

/**
 * Cart lines merged with fresh server data. Prices and stock shown in the cart
 * and sent to WhatsApp always come from the live catalog.
 */
export function useResolvedCart(active = true) {
  const { cart, patchSnapshots, hydrated } = useStore();
  const { lang, t } = useI18n();
  const [fresh, setFresh] = useState<Map<string, FreshLine>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const key = cart.map((l) => `${l.productId}:${l.variantId}`).sort().join("|");

  useEffect(() => {
    if (!active || !hydrated || !key) return;
    let cancelled = false;
    const refs = key.split("|").map((k) => {
      const [productId, variantId] = k.split(":");
      return { productId, variantId };
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for an async fetch
    setLoading(true);
    refreshCart(refs, lang)
      .then((rows) => {
        if (cancelled) return;
        setError(false);
        setFresh(new Map(rows.map((r) => [r.variantId, r])));
        const patches = new Map<string, Partial<CartLine["snapshot"]>>();
        for (const r of rows) {
          if (r.found) {
            patches.set(r.variantId, {
              unitPrice: r.unitPrice,
              name: r.name,
              brand: r.brand,
              sku: r.sku,
              size: r.size,
              color: r.color,
              image: r.image,
              slug: r.slug,
            });
          }
        }
        patchSnapshots(patches);
      })
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [key, active, hydrated, patchSnapshots, lang]);

  const lines: ViewLine[] = useMemo(
    () =>
      cart.map((line) => {
        const f = fresh.get(line.variantId) ?? null;
        let issue: string | null = null;
        let orderable = true;
        let orderQty = line.quantity;
        if (f && !f.found) {
          orderable = false;
          issue = t.cart.notAvailable;
        } else if (f && !f.available) {
          orderable = false;
          issue = t.cart.noStock;
        } else if (f && !f.isPreorder && f.stock < line.quantity) {
          orderQty = f.stock;
          issue = fmt(t.cart.onlyN, { n: f.stock });
        }
        return {
          ...line,
          fresh: f,
          orderable,
          orderQty,
          unitPrice: f?.found ? f.unitPrice : line.snapshot.unitPrice,
          compareAtPrice: f?.compareAtPrice ?? null,
          issue,
        };
      }),
    [cart, fresh, t],
  );

  const orderable = lines.filter((l) => l.orderable && l.orderQty > 0);
  const subtotal = orderable.reduce((s, l) => s + l.unitPrice * l.orderQty, 0);
  const units = orderable.reduce((s, l) => s + l.orderQty, 0);
  const verified = !key || (fresh.size > 0 && cart.every((l) => fresh.has(l.variantId)));

  return { lines, orderable, subtotal, units, loading, error, verified, hydrated };
}
