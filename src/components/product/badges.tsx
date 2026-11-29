import { discountPercent, isInStock, isLowStock, isOnSale } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductBadges({ product, className = "" }: { product: Product; className?: string }) {
  const badges: { label: string; tone: "dark" | "light" | "sale" }[] = [];
  if (!isInStock(product)) badges.push({ label: "Sold out", tone: "light" });
  else {
    if (product.isPreorder) badges.push({ label: "Preorder", tone: "dark" });
    if (product.isNewArrival) badges.push({ label: "New", tone: "light" });
    if (isOnSale(product)) badges.push({ label: `Sale −${discountPercent(product)}%`, tone: "sale" });
    if (isLowStock(product)) badges.push({ label: "Limited stock", tone: "light" });
  }
  if (badges.length === 0) return null;
  const tones = {
    dark: "bg-ink text-paper",
    light: "bg-paper/95 text-ink",
    sale: "bg-sale text-paper",
  };
  return (
    <ul className={`pointer-events-none flex flex-col items-start gap-1 ${className}`}>
      {badges.slice(0, 3).map((b) => (
        <li key={b.label} className={`label px-2 py-1 text-[0.58rem] leading-none ${tones[b.tone]}`}>
          {b.label}
        </li>
      ))}
    </ul>
  );
}
