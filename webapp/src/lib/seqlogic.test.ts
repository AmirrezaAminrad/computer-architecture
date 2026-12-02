import assert from "node:assert/strict";
import { test } from "node:test";
import { termOf } from "./qm.ts";
import { hazardFree, implicationTable, partitionSteps, priorityEncode, raceKind, runMachine, sequenceDetector, simulateSop, type StateTable } from "./seqlogic.ts";

test("priority encoder", () => {
  assert.deepEqual(priorityEncode([0, 0, 0, 0]), { code: 0, valid: 0 });
  assert.deepEqual(priorityEncode([1, 0, 1, 0]), { code: 2, valid: 1 });
  assert.deepEqual(priorityEncode([1, 1, 1, 1]), { code: 3, valid: 1 });
});

test("sequence detectors agree with naive matching", () => {
  const xs = Array.from({ length: 400 }, (_, i) => ((i * 7919) >> 3) & 1 ^ (i % 5 === 0 ? 1 : 0));
  for (const p of ["101", "1011", "110", "111", "0110", "1001"])
    for (const overlap of [true, false]) {
      let last = -Infinity;
      const want = xs.map((_, i) => {
        const hit = i + 1 >= p.length && xs.slice(i + 1 - p.length, i + 1).join("") === p && (overlap || i + 1 - p.length > last);
        if (hit) last = i;
        return hit ? 1 : 0;
      });
      for (const kind of ["mealy", "moore"] as const)
        assert.deepEqual(runMachine(sequenceDetector(p, overlap, kind), xs).map((r) => r.out), want, `${p} ${overlap} ${kind}`);
      assert.equal(sequenceDetector(p, overlap, "mealy").names.length, p.length);
      assert.equal(sequenceDetector(p, overlap, "moore").names.length, p.length + 1);
    }
});

// one input, seven states; reduces to a, b, c, {d,f}, {e,g}
const T: StateTable = {
  names: ["a", "b", "c", "d", "e", "f", "g"],
  next: [[0, 1], [2, 3], [0, 3], [4, 5], [0, 5], [6, 5], [0, 5]],
  out: [[0, 0], [0, 0], [0, 0], [0, 1], [0, 1], [0, 1], [0, 1]],
};

test("implication table and partitioning agree", () => {
  const imp = implicationTable(T);
  const part = partitionSteps(T);
  const norm = (c: number[][]) => c.map((g) => g.join("")).sort().join(" ");
  assert.equal(norm(imp.classes), norm(part[part.length - 1]));
  assert.equal(norm(imp.classes), "0 1 2 35 46");
  // random tables
  for (let seed = 1; seed < 200; seed++) {
    let s = seed;
    const rnd = (k: number) => ((s = (s * 1103515245 + 12345) % 2 ** 31), s % k);
    const n = 3 + rnd(5);
    const t: StateTable = { names: [...Array(n)].map((_, i) => "s" + i), next: [...Array(n)].map(() => [rnd(n), rnd(n)]), out: [...Array(n)].map(() => [rnd(2), rnd(2)]) };
    const p = partitionSteps(t);
    assert.equal(norm(implicationTable(t).classes), norm(p[p.length - 1]), `seed ${seed}`);
  }
});

test("consensus term removes the static-1 hazard", () => {
  const ones = [1, 3, 6, 7]; // F = A′C + AB  (A first)
  const { cover, pairs, extra } = hazardFree(3, ones);
  assert.deepEqual(cover.map((t) => termOf(t.bits)).sort(), ["AB", "A′C"]);
  assert.deepEqual(pairs, [[3, 7]]);
  assert.deepEqual(extra.map((t) => termOf(t.bits)), ["BC"]);
  const d = { not: 3, and: 2, or: 2 };
  const glitch = simulateSop(3, cover.map((t) => t.bits), 7, 0, 5, 30, d).f; // A: 1 → 0 with B = C = 1
  assert.ok(glitch.slice(0, 5).every((v) => v === 1) && glitch.includes(0) && glitch[29] === 1);
  const fixed = simulateSop(3, [...cover, ...extra].map((t) => t.bits), 7, 0, 5, 30, d).f;
  assert.ok(fixed.every((v) => v === 1));
});

test("critical vs non-critical race", () => {
  // states 00 01 11 10 as numbers 0 1 3 2; x = 1 from 00 wants 11
  const nonCritical = [[0, 3], [1, 3], [0, 3], [2, 3]];
  const critical = [[0, 3], [1, 1], [0, 3], [2, 3]];
  assert.deepEqual(raceKind(nonCritical, 0, 1).critical, false);
  const r = raceKind(critical, 0, 1);
  assert.equal(r.race, true);
  assert.equal(r.critical, true);
  assert.deepEqual(r.a, [0, 2, 3]);
  assert.deepEqual(r.b, [0, 1]);
});

test("don't-care minimization: JK from T needs T = JQ′ + KQ", async () => {
  const { minimizeDc } = await import("./seqlogic.ts");
  // vars J K Q; T = 1 when the state must change
  const ones: number[] = [];
  for (let m = 0; m < 8; m++) {
    const [j, k, q] = [(m >> 2) & 1, (m >> 1) & 1, m & 1];
    const next = j ? (k ? 1 - q : 1) : k ? 0 : q;
    if (next !== q) ones.push(m);
  }
  assert.deepEqual(minimizeDc(3, ones, []).map((t) => termOf(t.bits)).sort(), ["AC′", "BC"]);
  assert.deepEqual(minimizeDc(2, [1], [3]).map((t) => termOf(t.bits)), ["B"]);
});
