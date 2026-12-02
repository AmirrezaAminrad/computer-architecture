import assert from "node:assert/strict";
import { test } from "node:test";
import { timeline } from "./iomodes.ts";

const P = { words: 4, period: 6, isr: 3, setup: 2, span: 40 };

test("programmed I/O keeps the CPU busy until the last word is stored", () => {
  const r = timeline("programmed", P);
  assert.equal(r.done, 26); // last word ready at 24, +2 to move it
  assert.equal(r.cells.slice(0, 26).every((c) => c === "io"), true);
  assert.equal(r.utilization, 14 / 40);
});

test("interrupt I/O only pays per word", () => {
  const r = timeline("interrupt", P);
  assert.deepEqual(r.xfer, [8, 14, 20, 26]);
  assert.equal(r.utilization, (40 - 12) / 40);
});

test("cycle stealing takes one cycle per word plus setup and a final interrupt", () => {
  const r = timeline("steal", P);
  assert.deepEqual(r.xfer, [6, 12, 18, 24]);
  assert.equal(r.utilization, (40 - 2 - 4 - 3) / 40);
});

test("burst transfers the whole block back to back", () => {
  const r = timeline("burst", P);
  assert.deepEqual(r.xfer, [24, 25, 26, 27]);
  assert.equal(r.done, 31);
  assert.equal(r.utilization, (40 - 2 - 4 - 3) / 40);
});

test("a slow ISR backs up when words arrive faster than it runs", () => {
  const r = timeline("interrupt", { ...P, period: 2, isr: 3 });
  assert.deepEqual(r.xfer, [4, 7, 10, 13]);
});
