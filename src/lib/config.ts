/**
 * Central store configuration. Everything that changes per business lives
 * here or in environment variables — never hard-coded in components.
 */

const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "NOVARA",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  currency: process.env.NEXT_PUBLIC_CURRENCY || "EUR",
  /** International format, digits only (e.g. 38344123456). Validated in lib/whatsapp. */
  whatsappNumber: rawWhatsApp,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  shipping: {
    freeThreshold: Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 80),
    /** Per language; the English text has its own optional env var. */
    deliveryDays: {
      sq: process.env.NEXT_PUBLIC_DELIVERY_DAYS || "1–3 ditë pune",
      en: process.env.NEXT_PUBLIC_DELIVERY_DAYS_EN || "1–3 business days",
    },
    returnDays: Number(process.env.NEXT_PUBLIC_RETURN_DAYS || 14),
  },
} as const;

export const CATALOG_TAG = "catalog";
export const CONTENT_TAG = "content";
export const PAGE_SIZE = 24;
