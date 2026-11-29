import { siteConfig } from "./config";
import type { Product, ProductVariant } from "./types";
import { formatMoney } from "./whatsapp";

export function formatPrice(value: number): string {
  return formatMoney(value, siteConfig.currency);
}

export function effectivePrice(product: Pick<Product, "price" | "salePrice">): number {
  return isOnSale(product) ? (product.salePrice as number) : product.price;
}

export function isOnSale(product: Pick<Product, "price" | "salePrice">): boolean {
  return product.salePrice != null && product.salePrice > 0 && product.salePrice < product.price;
}

export function discountPercent(product: Pick<Product, "price" | "salePrice">): number {
  if (!isOnSale(product)) return 0;
  return Math.round((1 - (product.salePrice as number) / product.price) * 100);
}

export function activeVariants(product: Product): ProductVariant[] {
  return product.variants.filter((v) => v.isActive);
}

export function totalStock(product: Product): number {
  return activeVariants(product).reduce((sum, v) => sum + Math.max(0, v.stock), 0);
}

export function isInStock(product: Product): boolean {
  return product.isPreorder || totalStock(product) > 0;
}

export function isLowStock(product: Product): boolean {
  const stock = totalStock(product);
  return !product.isPreorder && stock > 0 && stock <= product.lowStockThreshold;
}

export function uniqueSizes(product: Product): string[] {
  return [...new Set(activeVariants(product).map((v) => v.size).filter(Boolean) as string[])];
}

export function uniqueColors(product: Product): { name: string; hex: string | null }[] {
  const map = new Map<string, string | null>();
  for (const v of activeVariants(product)) {
    if (v.color && !map.has(v.color)) map.set(v.color, v.colorHex);
  }
  return [...map].map(([name, hex]) => ({ name, hex }));
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export const genderLabels: Record<string, string> = {
  women: "Femra",
  men: "Meshkuj",
  unisex: "Unisex",
};
