import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dayRange,
  formatStoreDateTime,
  isValidDateString,
  mergeMovementItems,
  movementErrorMessage,
  summarizeMovements,
  todayInStore,
} from "../src/lib/stock-movements.ts";

test("dayRange covers one local day in Tirana (winter, UTC+1)", () => {
  assert.deepEqual(dayRange("2026-12-01"), { from: "2026-11-30T23:00:00.000Z", to: "2026-12-01T23:00:00.000Z" });
});

test("dayRange covers one local day in Tirana (summer, UTC+2)", () => {
  assert.deepEqual(dayRange("2026-07-15"), { from: "2026-07-14T22:00:00.000Z", to: "2026-07-15T22:00:00.000Z" });
});

test("dayRange handles DST change days (23h and 25h days) and month/year ends", () => {
  const spring = dayRange("2026-03-29"); // clocks go forward
  assert.equal(spring.from, "2026-03-28T23:00:00.000Z");
  assert.equal(spring.to, "2026-03-29T22:00:00.000Z");
  const autumn = dayRange("2026-10-25"); // clocks go back
  assert.equal(autumn.from, "2026-10-24T22:00:00.000Z");
  assert.equal(autumn.to, "2026-10-25T23:00:00.000Z");
  assert.equal(dayRange("2026-12-31").to, "2026-12-31T23:00:00.000Z");
  assert.equal(dayRange("2028-02-29").to, "2028-02-29T23:00:00.000Z");
});

test("todayInStore uses Tirana time, not UTC", () => {
  assert.equal(todayInStore(new Date("2026-11-30T23:30:00Z")), "2026-12-01"); // 00:30 in Tirana
  assert.equal(todayInStore(new Date("2026-11-30T22:59:59Z")), "2026-11-30"); // 23:59 in Tirana
});

test("formatStoreDateTime is deterministic", () => {
  assert.equal(formatStoreDateTime("2026-12-01T08:05:00Z"), "01.12.2026 09:05");
  assert.equal(formatStoreDateTime("2026-07-01T22:30:00Z"), "02.07.2026 00:30");
});

test("isValidDateString rejects impossible dates", () => {
  assert.equal(isValidDateString("2026-12-01"), true);
  for (const bad of ["2026-02-30", "2026-13-01", "2026-1-1", "", "abc", null, "2026-12-01T00:00"]) assert.equal(isValidDateString(bad), false, String(bad));
});

test("summarizeMovements counts units per type", () => {
  const s = summarizeMovements([
    { movement_type: "out", delta: -2 },
    { movement_type: "out", delta: -1 },
    { movement_type: "in", delta: 10 },
    { movement_type: "adjustment", delta: -3 },
    { movement_type: "adjustment", delta: 1 },
  ]);
  assert.deepEqual(s, { soldUnits: 3, receivedUnits: 10, adjustmentNet: -2, sales: 2, receipts: 1, adjustments: 2 });
});

test("mergeMovementItems adds up repeated variants", () => {
  assert.deepEqual(mergeMovementItems([{ variantId: "a", quantity: 2 }, { variantId: "b", quantity: 1 }, { variantId: "a", quantity: 3 }]), [
    { variantId: "a", quantity: 5 },
    { variantId: "b", quantity: 1 },
  ]);
});

test("movementErrorMessage explains database errors in Albanian", () => {
  assert.match(movementErrorMessage({ code: "P0001", message: "insufficient_stock:NV-123-M:2:5" }), /NV-123-M: ka 2 copë, po shënoni 5/);
  assert.match(movementErrorMessage({ code: "PGRST202", message: "Could not find the function" }), /0003_stock_movements\.sql/);
  assert.match(movementErrorMessage({ code: "42501", message: "not authorized" }), /leje/);
  assert.match(movementErrorMessage({ code: "XX000", message: "boom" }), /Asgjë nuk u ndryshua/);
});
