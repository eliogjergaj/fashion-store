"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { ProductImage } from "@/components/ui/product-image";
import { QuantityStepper } from "@/components/ui/quantity";
import { formatPrice } from "@/lib/format";
import { MAX_LINE_QTY } from "@/lib/store/schemas";
import type { ViewLine } from "./use-resolved-cart";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function CartLineItem({ line, onNavigate, large = false, className = "" }: { line: ViewLine; onNavigate?: () => void; large?: boolean; className?: string }) {
  const { setQuantity, removeFromCart } = useStore();
  const { t, href: lhref } = useI18n();
  const c = t.cart;
  const s = line.snapshot;
  const max = line.fresh?.found && !line.fresh.isPreorder ? Math.max(1, Math.min(MAX_LINE_QTY, line.fresh.stock)) : MAX_LINE_QTY;
  const href = lhref(`/products/${s.slug}`);

  return (
    <li className={`flex gap-4 ${line.orderable ? "" : "opacity-60"} ${className}`}>
      <Link href={href} onClick={onNavigate} className={`relative shrink-0 overflow-hidden bg-sand-light ${large ? "h-40 w-30 md:h-48 md:w-36" : "h-32 w-24"}`}>
        <ProductImage src={s.image} alt={s.name} fill sizes="150px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {s.brand && <p className="label text-[0.6rem] text-stone-500">{s.brand}</p>}
            <Link href={href} onClick={onNavigate} className="link-underline mt-1 block text-sm leading-snug">
              {s.name}
            </Link>
          </div>
          <button onClick={() => removeFromCart(line.variantId)} className="-mt-1 -mr-1 p-1 text-stone-500 transition-colors hover:text-ink" aria-label={fmt(c.remove, { name: s.name })}>
            <X className="size-4" strokeWidth={1.25} />
          </button>
        </div>
        <dl className="mt-2 space-y-0.5 text-xs text-stone-600">
          {s.size && (
            <div className="flex gap-1">
              <dt>{c.size}</dt>
              <dd className="text-ink">{s.size}</dd>
            </div>
          )}
          {s.color && (
            <div className="flex gap-1">
              <dt>{c.color}</dt>
              <dd className="text-ink">{s.color}</dd>
            </div>
          )}
          <div className="flex gap-1">
            <dt>{c.price}</dt>
            <dd className={line.compareAtPrice ? "text-sale" : "text-ink"}>
              {formatPrice(line.unitPrice)}
              {line.compareAtPrice && <s className="ml-1.5 text-stone-500">{formatPrice(line.compareAtPrice)}</s>}
            </dd>
          </div>
          {large && (
            <div className="flex gap-1">
              <dt>{c.sku}</dt>
              <dd className="text-ink">{s.sku}</dd>
            </div>
          )}
        </dl>
        {line.fresh?.isPreorder && <p className="label mt-1 text-[0.6rem] text-stone-500">{t.product.preorder}</p>}
        {line.issue && <p className="mt-1 text-xs text-sale">{line.issue}</p>}
        <div className="mt-auto flex items-end justify-between pt-3">
          <QuantityStepper size="sm" value={line.quantity} max={max} onChange={(q) => setQuantity(line.variantId, q)} label={fmt(c.quantityFor, { name: s.name })} />
          <p className="text-sm tabular-nums">{formatPrice(line.unitPrice * (line.orderable ? line.orderQty : line.quantity))}</p>
        </div>
      </div>
    </li>
  );
}
