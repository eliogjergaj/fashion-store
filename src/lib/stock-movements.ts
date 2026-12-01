/**
 * Stock movements ("Lëvizjet e stokut") — shared, dependency-free helpers.
 * Pure module so it can be unit tested with `node --test` and imported from
 * both server and client code.
 */

export type MovementType = "in" | "out" | "adjustment";

export interface StockMovement {
  id: string;
  seq: number;
  variant_id: string | null;
  product_id: string | null;
  product_name: string;
  sku: string;
  size: string | null;
  color: string | null;
  movement_type: MovementType;
  delta: number;
  stock_before: number;
  stock_after: number;
  note: string | null;
  created_by_email: string | null;
  created_at: string;
}

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  out: "Shitje",
  in: "Hyrje në dyqan",
  adjustment: "Korrigjim",
};

export const MAX_MOVEMENT_QTY = 100000;
export const MAX_NOTE_LENGTH = 300;

/** The store's local time zone: day boundaries ("today") are computed here. */
export const STORE_TIME_ZONE = "Europe/Tirane";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for a real calendar date written as YYYY-MM-DD. */
export function isValidDateString(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d && y >= 2000 && y <= 2100;
}

function zonedParts(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

/** Offset (ms) of `timeZone` from UTC at a given instant. */
function offsetMs(instant: number, timeZone: string): number {
  const p = zonedParts(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - (instant - (((instant % 1000) + 1000) % 1000));
}

/** UTC instant of local midnight for the given calendar day. */
function zonedMidnight(y: number, m: number, d: number, timeZone: string): number {
  const guess = Date.UTC(y, m - 1, d);
  const first = guess - offsetMs(guess, timeZone);
  // Re-check once: the offset can differ on either side of a DST change.
  return guess - offsetMs(first, timeZone);
}

/** [from, to) as ISO strings covering one local calendar day. */
export function dayRange(date: string, timeZone = STORE_TIME_ZONE): { from: string; to: string } {
  if (!isValidDateString(date)) throw new Error(`Invalid date: ${date}`);
  const [y, m, d] = date.split("-").map(Number);
  return {
    from: new Date(zonedMidnight(y, m, d, timeZone)).toISOString(),
    to: new Date(zonedMidnight(y, m, d + 1, timeZone)).toISOString(),
  };
}

/** Today's date (YYYY-MM-DD) in the store's time zone. */
export function todayInStore(now: Date = new Date(), timeZone = STORE_TIME_ZONE): string {
  const p = zonedParts(now.getTime(), timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Deterministic "dd.mm.yyyy HH:MM" in the store's time zone. */
export function formatStoreDateTime(iso: string, timeZone = STORE_TIME_ZONE): string {
  const p = zonedParts(new Date(iso).getTime(), timeZone);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(p.day)}.${two(p.month)}.${p.year} ${two(p.hour)}:${two(p.minute)}`;
}

export interface MovementSummary {
  soldUnits: number;
  receivedUnits: number;
  adjustmentNet: number;
  sales: number;
  receipts: number;
  adjustments: number;
}

export function summarizeMovements(rows: Pick<StockMovement, "movement_type" | "delta">[]): MovementSummary {
  const s: MovementSummary = { soldUnits: 0, receivedUnits: 0, adjustmentNet: 0, sales: 0, receipts: 0, adjustments: 0 };
  for (const r of rows) {
    if (r.movement_type === "out") {
      s.soldUnits += -r.delta;
      s.sales++;
    } else if (r.movement_type === "in") {
      s.receivedUnits += r.delta;
      s.receipts++;
    } else {
      s.adjustmentNet += r.delta;
      s.adjustments++;
    }
  }
  return s;
}

/** Combines repeated variants into one line (quantities added together). */
export function mergeMovementItems(items: { variantId: string; quantity: number }[]) {
  const map = new Map<string, number>();
  for (const it of items) map.set(it.variantId, (map.get(it.variantId) ?? 0) + it.quantity);
  return [...map].map(([variantId, quantity]) => ({ variantId, quantity }));
}

/** Translates errors raised by admin_record_stock_movements into Albanian. */
export function movementErrorMessage(error: { code?: string; message?: string }): string {
  const msg = error.message ?? "";
  const insufficient = /insufficient_stock:(.*):(\d+):(\d+)/.exec(msg);
  if (insufficient) {
    const [, sku, available, requested] = insufficient;
    return `Stoku nuk mjafton për ${sku}: ka ${available} copë, po shënoni ${requested}. Asgjë nuk u ndryshua.`;
  }
  if (msg.includes("variant_not_found")) return "Një nga variantet nuk ekziston më (mund të jetë fshirë). Rifreskoni faqen.";
  if (msg.includes("note_too_long")) return `Shënimi duhet të ketë maksimumi ${MAX_NOTE_LENGTH} karaktere.`;
  if (msg.includes("stock_too_large")) return "Sasia e stokut do të ishte shumë e madhe.";
  if (msg.includes("invalid_item") || msg.includes("invalid_type") || msg.includes("no_items") || msg.includes("too_many_items"))
    return "Të dhëna të pavlefshme. Kontrolloni sasitë.";
  if (error.code === "42501" || msg.includes("not authorized")) return "Nuk keni leje për këtë veprim.";
  if (isMissingMigration(error))
    return "Funksioni i lëvizjeve të stokut nuk është instaluar në databazë. Ekzekutoni supabase/migrations/0003_stock_movements.sql në Supabase → SQL Editor.";
  return "Ndodhi një gabim në databazë. Asgjë nuk u ndryshua. Provoni përsëri.";
}

/** The 0003 migration has not been run yet (table or function missing). */
export function isMissingMigration(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "PGRST202" || // function not found in schema cache
    error.code === "PGRST205" || // table not found in schema cache
    error.code === "42883" || // undefined function
    error.code === "42P01" // undefined table
  );
}
