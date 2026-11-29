import { z } from "zod";

export const MAX_LINE_QTY = 20;

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().min(1).max(64),
  quantity: z.number().int().min(1).max(MAX_LINE_QTY),
  snapshot: z.object({
    slug: z.string().max(120),
    name: z.string().max(200),
    brand: z.string().max(120).nullable(),
    sku: z.string().max(80),
    size: z.string().max(40).nullable(),
    color: z.string().max(60).nullable(),
    unitPrice: z.number().min(0),
    image: z.string().max(1000).nullable(),
  }),
});

export const cartSchema = z.array(cartLineSchema).max(50);

export const wishlistItemSchema = z.object({
  productId: z.string().min(1).max(64),
  addedAt: z.number(),
});
export const wishlistSchema = z.array(wishlistItemSchema).max(200);
