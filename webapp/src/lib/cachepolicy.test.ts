import assert from "node:assert/strict";
import { test } from "node:test";
import { simulateRW, type Policy, type Ref } from "./cachepolicy.ts";

const cfg = { lines: 2, block: 4, ways: 2, addrBits: 8 }; // one set, 2 ways, fully associative
const P = (p: Partial<Policy>): Policy => ({ repl: "lru", write: "wb", allocate: true, seed: 1, ...p });
const R = (s: string): Ref[] => s.split(" ").map((x) => ({ addr: parseInt(x), write: x.endsWith("w") }));
const end = (refs: Ref[], p: Policy) => {
  const r = simulateRW(refs, cfg, p);
  return { ...r.traffic[r.traffic.length - 1], hits: r.accesses.filter((a) => a.hit).length };
};

test("write-through writes every store to memory", () => {
  // 0w miss(fetch) · 0w hit · 0w hit
  assert.deepEqual(end(R("0w 0w 0w"), P({ write: "wt" })), { fetches: 1, wordWrites: 3, writeBacks: 0, hits: 2 });
});

test("write-back defers stores until a dirty block is evicted", () => {
  // 0w, 4w, 8 evicts block 0 (dirty) → one write-back
  assert.deepEqual(end(R("0w 0w 4w 8"), P({})), { fetches: 3, wordWrites: 0, writeBacks: 1, hits: 1 });
});

test("no-write-allocate leaves the cache alone on a write miss", () => {
  // textbook pattern: write 100, write 100, read 200, write 200, write 100
  const refs = R("100w 100w 200 200w 100w");
  const hitsOf = (allocate: boolean) => simulateRW(refs, cfg, P({ write: "wt", allocate })).accesses.map((a) => a.hit);
  assert.deepEqual(hitsOf(true), [false, true, false, true, true]);
  assert.deepEqual(hitsOf(false), [false, false, false, true, false]);
});

test("FIFO evicts the oldest fill, LRU the least recent use", () => {
  const refs = R("0 4 0 8 0"); // after 0,4,0: LRU victim is 4, FIFO victim is 0
  assert.equal(end(refs, P({ repl: "lru" })).hits, 2);
  assert.equal(end(refs, P({ repl: "fifo" })).hits, 1);
});

test("random replacement is reproducible for a seed", () => {
  const refs = R("0 4 8 0 4 8 12 0 4 8");
  const a = simulateRW(refs, cfg, P({ repl: "random", seed: 7 })).accesses.map((x) => x.hit);
  const b = simulateRW(refs, cfg, P({ repl: "random", seed: 7 })).accesses.map((x) => x.hit);
  assert.deepEqual(a, b);
});
