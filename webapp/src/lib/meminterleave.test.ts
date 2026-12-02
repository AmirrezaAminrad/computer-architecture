import assert from "node:assert/strict";
import { test } from "node:test";
import { bankOf, schedule, wordInBank } from "./meminterleave.ts";

const seq = (n: number, stride: number) => Array.from({ length: n }, (_, i) => i * stride);

test("low-order interleaving spreads consecutive words over banks", () => {
  assert.deepEqual(seq(6, 1).map((a) => bankOf(a, 4, 0)), [0, 1, 2, 3, 0, 1]);
  assert.equal(wordInBank(5, 4, 0), 1);
});

test("high-order interleaving keeps consecutive words in one bank", () => {
  assert.deepEqual([0, 1, 63, 64, 255].map((a) => bankOf(a, 4, 6)), [0, 0, 0, 1, 3]);
  assert.equal(wordInBank(64 + 5, 4, 6), 5);
});

test("stride 1 overlaps fully, stride = banks serialises", () => {
  const a = schedule(seq(8, 1), 4, 0, 4);
  assert.equal(a.total, 11); // starts 0..7, last finishes at 7 + 4
  assert.equal(a.conflicts, 0);
  const b = schedule(seq(8, 4), 4, 0, 4);
  assert.equal(b.total, 32);
  assert.equal(b.conflicts, 7);
});

test("odd stride is conflict-free with a power-of-two bank count", () => {
  assert.equal(schedule(seq(16, 3), 4, 0, 4).conflicts, 0);
});

test("selecting middle bits fixes a column walk (stride 8)", () => {
  assert.equal(schedule(seq(8, 8), 8, 0, 8).conflicts, 7);
  assert.equal(schedule(seq(8, 8), 8, 3, 8).conflicts, 0);
});
