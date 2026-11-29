import { effectivePrice } from "./format";
import type { CartLine, Product, ProductVariant } from "./types";

export function buildCartLine(product: Product, variant: ProductVariant, quantity: number): CartLine {
  const colorImage = product.images.find((i) => i.color && i.color === variant.color);
  return {
    productId: product.id,
    variantId: variant.id,
    quantity,
    snapshot: {
      slug: product.slug,
      name: product.name,
      brand: product.brand?.name ?? null,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      unitPrice: effectivePrice(product),
      image: (colorImage ?? product.images[0])?.url ?? null,
    },
  };
}

/** Max quantity a customer may add for a variant (preorders aren't stock-limited). */
export function maxQtyFor(product: Product, variant: ProductVariant): number {
  return product.isPreorder ? 20 : Math.max(0, Math.min(20, variant.stock));
}

export function variantAvailable(product: Product, variant: ProductVariant): boolean {
  return variant.isActive && (product.isPreorder || variant.stock > 0);
}
