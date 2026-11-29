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
}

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
  const lines: string[] = [];
  lines.push(`Përshëndetje ${cfg.storeName}!`);
  lines.push(
    items.length === 1
      ? "Dëshiroj të porosis produktin e mëposhtëm:"
      : "Dëshiroj të porosis produktet e mëposhtme:",
  );
  lines.push("");

  let total = 0;
  items.forEach((item, index) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    const subtotal = item.unitPrice * qty;
    total += subtotal;

    lines.push(`*${index + 1}. ${item.name}*`);
    if (item.brand) lines.push(`Marka: ${item.brand}`);
    lines.push(`SKU: ${item.sku}`);
    if (item.size) lines.push(`Madhësia: ${item.size}`);
    if (item.color) lines.push(`Ngjyra: ${item.color}`);
    lines.push(`Sasia: ${qty}`);
    lines.push(
      qty > 1
        ? `Çmimi: ${money(item.unitPrice, cfg)} × ${qty} = ${money(subtotal, cfg)}`
        : `Çmimi: ${money(item.unitPrice, cfg)}`,
    );
    if (item.isPreorder) lines.push("Statusi: Preorder");
    if (includeLinks && item.url) lines.push(`Linku: ${item.url}`);
    lines.push("");
  });

  const units = items.reduce((sum, i) => sum + Math.max(1, Math.floor(i.quantity)), 0);
  lines.push("------------------------");
  lines.push(`Artikuj gjithsej: ${units}`);
  lines.push(`*Totali i produkteve: ${money(total, cfg)}*`);
  lines.push("(Kostoja e transportit konfirmohet në bisedë)");
  lines.push("");
  lines.push("Ju lutem më konfirmoni disponueshmërinë dhe detajet e dërgesës. Faleminderit!");
  return lines.join("\n");
}

export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function createWhatsAppOrder(
  items: WhatsAppOrderItem[],
  rawNumber: string | undefined | null,
  cfg: Omit<WhatsAppConfig, "number">,
): WhatsAppResult {
  const number = normalizeWhatsAppNumber(rawNumber);
  if (!number) {
    return {
      ok: false,
      reason: "not-configured",
      message: "Numri i WhatsApp nuk është konfiguruar. Ju lutem na kontaktoni në mënyrë tjetër.",
    };
  }
  const valid = items.filter((i) => i.quantity > 0);
  if (valid.length === 0) {
    return { ok: false, reason: "empty", message: "Shporta juaj është bosh." };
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
