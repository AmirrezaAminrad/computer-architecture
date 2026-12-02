import assert from "node:assert/strict";
import { test } from "node:test";
import { runPaging, type PageAlgo } from "./paging.ts";

const f = (refs: number[], n: number, a: PageAlgo) => runPaging(refs, n, a).faults;
const BELADY = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const CLASSIC = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

test("Belady's anomaly: FIFO gets worse with more frames", () => {
  assert.equal(f(BELADY, 3, "fifo"), 9);
  assert.equal(f(BELADY, 4, "fifo"), 10);
});

test("LRU and OPT are stack algorithms: never worse with more frames", () => {
  for (const a of ["lru", "opt"] as const) for (let n = 1; n < 6; n++) assert.ok(f(BELADY, n + 1, a) <= f(BELADY, n, a));
  assert.equal(f(BELADY, 3, "lru"), 10);
  assert.equal(f(BELADY, 4, "lru"), 8);
  assert.equal(f(BELADY, 3, "opt"), 7);
  assert.equal(f(BELADY, 4, "opt"), 6);
});

test("classic 20-reference string with 3 frames", () => {
  assert.equal(f(CLASSIC, 3, "fifo"), 15);
  assert.equal(f(CLASSIC, 3, "lru"), 12);
  assert.equal(f(CLASSIC, 3, "opt"), 9);
});

test("OPT is a lower bound", () => {
  for (const a of ["fifo", "lru", "lfu"] as const) assert.ok(f(CLASSIC, 3, "opt") <= f(CLASSIC, 3, a));
});

test("frames hold the page in a fixed slot", () => {
  const s = runPaging([1, 2, 1, 3], 2, "lru").steps;
  assert.deepEqual(s[3].frames, [1, 3]); // 2 was least recently used
  assert.equal(s[3].victim, 2);
});
