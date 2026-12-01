/**
 * WhatsApp Click-to-Chat order messages.
 *
 * Pure functions with no framework imports so they can be unit tested with
 * `node --test`. Opening WhatsApp NEVER means an order was placed: the customer
 * must press "send" themselves and the business confirms manually.
 */

export interface WhatsAppOrderItem {
  name: string;
  brand: string | null;
  sku: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number;
  url?: string | null;
  isPreorder?: boolean;
}

export interface WhatsAppConfig {
  number: string;
  storeName: string;
  currency: string;
  locale: string;
  /** Language of the message (default Albanian). */
  lang?: MessageLang;
}

type MessageLang = "sq" | "en";

const TEXT = {
  sq: {
    hello: "Përshëndetje {store}!",
    intro1: "Dëshiroj të porosis produktin e mëposhtëm:",
    introN: "Dëshiroj të porosis produktet e mëposhtme:",
    brand: "Marka",
    size: "Madhësia",
    color: "Ngjyra",
    qty: "Sasia",
    price: "Çmimi",
    preorder: "Statusi: Preorder",
    link: "Linku",
    units: "Artikuj gjithsej",
    total: "Totali i produkteve",
    shipping: "(Kostoja e transportit konfirmohet në bisedë)",
    closing: "Ju lutem më konfirmoni disponueshmërinë dhe detajet e dërgesës. Faleminderit!",
    notConfigured: "Numri i WhatsApp nuk është konfiguruar. Ju lutem na kontaktoni në mënyrë tjetër.",
    empty: "Shporta juaj është bosh.",
  },
  en: {
    hello: "Hello {store}!",
    intro1: "I would like to order the following product:",
    introN: "I would like to order the following products:",
    brand: "Brand",
    size: "Size",
    color: "Colour",
    qty: "Quantity",
    price: "Price",
    preorder: "Status: Preorder",
    link: "Link",
    units: "Total items",
    total: "Products total",
    shipping: "(Shipping cost to be confirmed in the chat)",
    closing: "Please confirm availability and delivery details. Thank you!",
    notConfigured: "The WhatsApp number is not configured. Please contact us another way.",
    empty: "Your bag is empty.",
  },
} as const;

export type WhatsAppResult =
  | { ok: true; url: string; message: string }
  | { ok: false; reason: "not-configured" | "empty"; message: string };

/** wa.me only accepts digits in international format (no +, spaces or leading zeros). */
const E164_DIGITS = /^[1-9]\d{7,14}$/;

/** Removes formatting a human might have typed into the env var: spaces, dashes, "+", "00". */
export function normalizeWhatsAppNumber(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let digits = raw.trim().replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  return E164_DIGITS.test(digits) ? digits : null;
}

export function isWhatsAppConfigured(raw: string | undefined | null): boolean {
  return normalizeWhatsAppNumber(raw) !== null;
}

const SYMBOLS: Record<string, string> = { EUR: "€", ALL: "L", USD: "$", GBP: "£", CHF: "CHF", MKD: "ден" };

/**
 * Deterministic money formatting ("1.234,50 €"). Intl output for sq-AL differs
 * between Node and browsers (ICU data), which breaks hydration — so we format by hand.
 */
export function formatMoney(value: number, currency = "EUR"): string {
  const fixed = (Math.round(value * 100) / 100).toFixed(2);
  const [int, dec] = fixed.replace("-", "").split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const symbol = SYMBOLS[currency] ?? currency;
  return `${value < 0 ? "-" : ""}${grouped},${dec} ${symbol}`;
}

function money(value: number, cfg: WhatsAppConfig): string {
  return formatMoney(value, cfg.currency);
}

/** Max encoded URL length we trust across browsers / WhatsApp clients. */
const MAX_ENCODED_LENGTH = 6000;

export function buildOrderMessage(
  items: WhatsAppOrderItem[],
  cfg: WhatsAppConfig,
  options: { includeLinks?: boolean } = {},
): string {
  const includeLinks = options.includeLinks ?? true;
  const t = TEXT[cfg.lang ?? "sq"];
  const lines: string[] = [];
  lines.push(t.hello.replace("{store}", cfg.storeName));
  lines.push(items.length === 1 ? t.intro1 : t.introN);
  lines.push("");

  let total = 0;
  items.forEach((item, index) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    const subtotal = item.unitPrice * qty;
    total += subtotal;

    lines.push(`*${index + 1}. ${item.name}*`);
    if (item.brand) lines.push(`${t.brand}: ${item.brand}`);
    lines.push(`SKU: ${item.sku}`);
    if (item.size) lines.push(`${t.size}: ${item.size}`);
    if (item.color) lines.push(`${t.color}: ${item.color}`);
    lines.push(`${t.qty}: ${qty}`);
    lines.push(
      qty > 1
        ? `${t.price}: ${money(item.unitPrice, cfg)} × ${qty} = ${money(subtotal, cfg)}`
        : `${t.price}: ${money(item.unitPrice, cfg)}`,
    );
    if (item.isPreorder) lines.push(t.preorder);
    if (includeLinks && item.url) lines.push(`${t.link}: ${item.url}`);
    lines.push("");
  });

  const units = items.reduce((sum, i) => sum + Math.max(1, Math.floor(i.quantity)), 0);
  lines.push("------------------------");
  lines.push(`${t.units}: ${units}`);
  lines.push(`*${t.total}: ${money(total, cfg)}*`);
  lines.push(t.shipping);
  lines.push("");
  lines.push(t.closing);
  return lines.join("\n");
}

function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function createWhatsAppOrder(
  items: WhatsAppOrderItem[],
  rawNumber: string | undefined | null,
  cfg: Omit<WhatsAppConfig, "number">,
): WhatsAppResult {
  const t = TEXT[cfg.lang ?? "sq"];
  const number = normalizeWhatsAppNumber(rawNumber);
  if (!number) {
    return { ok: false, reason: "not-configured", message: t.notConfigured };
  }
  const valid = items.filter((i) => i.quantity > 0);
  if (valid.length === 0) {
    return { ok: false, reason: "empty", message: t.empty };
  }
  const full = { ...cfg, number };
  let message = buildOrderMessage(valid, full, { includeLinks: true });
  let url = buildWhatsAppUrl(number, message);
  if (url.length > MAX_ENCODED_LENGTH) {
    // Very large carts: drop product links to stay within URL limits.
    message = buildOrderMessage(valid, full, { includeLinks: false });
    url = buildWhatsAppUrl(number, message);
  }
  return { ok: true, url, message };
}

/** A plain "I have a question" chat link (floating button, contact page). */
export function createContactUrl(rawNumber: string | undefined | null, text: string): string | null {
  const number = normalizeWhatsAppNumber(rawNumber);
  return number ? buildWhatsAppUrl(number, text) : null;
}
