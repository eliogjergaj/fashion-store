"use client";

import { discountPercent, isInStock, isLowStock, isOnSale } from "@/lib/format";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";
import type { Product } from "@/lib/types";

export function ProductBadges({ product, className = "" }: { product: Product; className?: string }) {
  const b = useI18n().t.badges;
  const badges: { label: string; tone: "dark" | "light" | "sale" }[] = [];
  if (!isInStock(product)) badges.push({ label: b.soldOut, tone: "light" });
  else {
    if (product.isPreorder) badges.push({ label: b.preorder, tone: "dark" });
    if (product.isNewArrival) badges.push({ label: b.new, tone: "light" });
    if (isOnSale(product)) badges.push({ label: fmt(b.sale, { n: discountPercent(product) }), tone: "sale" });
    if (isLowStock(product)) badges.push({ label: b.limited, tone: "light" });
  }
  if (badges.length === 0) return null;
  const tones = {
    dark: "bg-ink text-paper",
    light: "bg-paper/95 text-ink",
    sale: "bg-sale text-paper",
  };
  return (
    <ul className={`pointer-events-none flex flex-col items-start gap-1 ${className}`}>
      {badges.slice(0, 3).map((x) => (
        <li key={x.label} className={`label px-2 py-1 text-[0.58rem] leading-none ${tones[x.tone]}`}>
          {x.label}
        </li>
      ))}
    </ul>
  );
}
