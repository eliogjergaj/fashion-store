import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildOrderMessage,
  createContactUrl,
  createWhatsAppOrder,
  isWhatsAppConfigured,
  normalizeWhatsAppNumber,
  type WhatsAppOrderItem,
} from "../src/lib/whatsapp.ts";

const cfg = { storeName: "NOVARA", currency: "EUR", locale: "sq-AL" };

const items: WhatsAppOrderItem[] = [
  { name: "Fustan Midi me Lule", brand: "Vesta", sku: "VE-DRE-1001-KRE-M", size: "M", color: "Krem", quantity: 2, unitPrice: 64, url: "https://shop.example/products/fustan-midi-me-lule" },
  { name: "Çantë Dore Lëkure", brand: "Lumen & Co", sku: "LU-BAG-1017-EKU", size: null, color: "E kuqe", quantity: 1, unitPrice: 169, url: "https://shop.example/products/cante-dore-lekure" },
];

test("normalizes international numbers and rejects invalid ones", () => {
  assert.equal(normalizeWhatsAppNumber("38344123456"), "38344123456");
  assert.equal(normalizeWhatsAppNumber("+383 44 123 456"), "38344123456");
  assert.equal(normalizeWhatsAppNumber("00355-69-123-4567"), "355691234567");
  assert.equal(normalizeWhatsAppNumber(""), null);
  assert.equal(normalizeWhatsAppNumber(undefined), null);
  assert.equal(normalizeWhatsAppNumber("044123456"), null, "leading zero = not international");
  assert.equal(normalizeWhatsAppNumber("NUMRI_WHATSAPP"), null);
  assert.equal(isWhatsAppConfigured("123"), false);
});

test("returns not-configured when the number is missing", () => {
  const r = createWhatsAppOrder(items, "", cfg);
  assert.equal(r.ok, false);
  assert.equal(r.ok === false && r.reason, "not-configured");
});

test("returns empty when the cart is empty", () => {
  const r = createWhatsAppOrder([], "38344123456", cfg);
  assert.equal(r.ok, false);
  assert.equal(r.ok === false && r.reason, "empty");
});

test("builds a wa.me URL with an encodeURIComponent-encoded message", () => {
  const r = createWhatsAppOrder(items, "+383 44 123 456", cfg);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.ok(r.url.startsWith("https://wa.me/38344123456?text="));
  const text = r.url.split("?text=")[1];
  assert.equal(text, encodeURIComponent(r.message));
  assert.equal(decodeURIComponent(text), r.message);
  assert.ok(!text.includes(" "), "no raw spaces in URL");
  assert.ok(!/[&#](?![0-9A-F]{2})/.test(text.replace(/%[0-9A-F]{2}/g, "")), "reserved chars are encoded");
});

test("message includes greeting, names, SKUs, sizes, colours, quantities, prices, total and links", () => {
  const m = buildOrderMessage(items, { ...cfg, number: "38344123456" });
  assert.match(m, /^Përshëndetje NOVARA!/);
  assert.match(m, /Fustan Midi me Lule/);
  assert.match(m, /SKU: VE-DRE-1001-KRE-M/);
  assert.match(m, /Madhësia: M/);
  assert.match(m, /Ngjyra: Krem/);
  assert.match(m, /Sasia: 2/);
  assert.match(m, /× 2/);
  assert.match(m, /Linku: https:\/\/shop\.example\/products\/fustan-midi-me-lule/);
  assert.doesNotMatch(m, /Madhësia: null/);
  // 2 × 64 + 169 = 297
  assert.match(m, /Totali i produkteve: 297,00\s€/);
  assert.match(m, /Artikuj gjithsej: 3/);
});

test("drops links for very large carts to stay within URL limits", () => {
  const many = Array.from({ length: 50 }, (_, i) => ({ ...items[0], sku: `SKU-${i}`, url: `https://shop.example/products/a-very-long-product-slug-number-${i}` }));
  const r = createWhatsAppOrder(many, "38344123456", cfg);
  assert.ok(r.ok);
  if (r.ok) assert.doesNotMatch(r.message, /Linku:/);
});

test("ignores lines with zero quantity", () => {
  const r = createWhatsAppOrder([{ ...items[0], quantity: 0 }], "38344123456", cfg);
  assert.equal(r.ok, false);
});

test("contact URL", () => {
  assert.equal(createContactUrl("", "hi"), null);
  assert.equal(createContactUrl("38344123456", "Përshëndetje!"), `https://wa.me/38344123456?text=${encodeURIComponent("Përshëndetje!")}`);
});

test("formatMoney is deterministic (same output on server and browser)", async () => {
  const { formatMoney } = await import("../src/lib/whatsapp.ts");
  assert.equal(formatMoney(64), "64,00 €");
  assert.equal(formatMoney(1234.5), "1.234,50 €");
  assert.equal(formatMoney(1234567.891), "1.234.567,89 €");
  assert.equal(formatMoney(0.1 + 0.2), "0,30 €");
  assert.equal(formatMoney(5, "ALL"), "5,00 L");
});
