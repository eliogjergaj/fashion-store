/**
 * Central store configuration. Everything that changes per business lives
 * here or in environment variables — never hard-coded in components.
 */

const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "NOVARA",
  tagline: "Atelier of modern dressing",
  description:
    "Veshje, këpucë dhe aksesorë premium për femra dhe meshkuj. Zgjidhni produktet dhe porositni lehtë përmes WhatsApp.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  locale: "sq-AL",
  htmlLang: "sq",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "EUR",
  /** International format, digits only (e.g. 38344123456). Validated in lib/whatsapp. */
  whatsappNumber: rawWhatsApp,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  shipping: {
    freeThreshold: Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 80),
    deliveryDays: process.env.NEXT_PUBLIC_DELIVERY_DAYS || "1–3 ditë pune",
    returnDays: Number(process.env.NEXT_PUBLIC_RETURN_DAYS || 14),
  },
  defaultAnnouncements: [
    "Porositni përmes WhatsApp — konfirmim i shpejtë dhe personal",
    "Transport falas për porositë mbi €80",
    "Kthim dhe ndërrim brenda 14 ditëve",
  ],
} as const;

export const CATALOG_TAG = "catalog";
export const CONTENT_TAG = "content";
export const PAGE_SIZE = 24;
