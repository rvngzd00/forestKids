import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dayMs,
  monthAt,
  rigaToday,
  tierOf,
  firstDay,
  prices,
} from "../src/dates.js";
test("Winter and summer cutoffs in Riga", () => {
  assert.equal(rigaToday(new Date("2026-12-31T22:04Z")), Date.UTC(2027, 0, 1));
  assert.equal(rigaToday(new Date("2026-07-15T21:02Z")), Date.UTC(2026, 6, 16));
});
test("Price changes on Friday and Monday", () => {
  const mon = Date.UTC(2026, 11, 21);
  assert.deepEqual(
    Array.from({ length: 7 }, (_, i) => prices[tierOf(mon + i * dayMs)]),
    [170, 170, 170, 170, 200, 200, 200],
  );
  assert.equal(firstDay(mon, 1), mon + 4 * dayMs);
  assert.equal(firstDay(mon + 6 * dayMs, 0), mon + 7 * dayMs);
  assert.equal(firstDay(mon, -1), mon);
});
test("Leap day and year boundary", () => {
  assert.equal(
    (monthAt(Date.UTC(2028, 1, 1), 1) - Date.UTC(2028, 1, 1)) / dayMs,
    29,
  );
  assert.equal(monthAt(Date.UTC(2027, 0, 31), -1), Date.UTC(2026, 11, 1));
});
