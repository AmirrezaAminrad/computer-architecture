import assert from "node:assert/strict";
import { test } from "node:test";
import { amdahl, delayLoads, fillDelaySlots, fpAdd, interleave, pipeSpeedup, predict, type PInstr } from "./pipe-ext.ts";

test("pipeline speedup and Amdahl", () => {
  assert.equal(pipeSpeedup(4, 6) * 9, 24); // 6 tasks, 4 segments: 9 cycles instead of 24
  assert.ok(Math.abs(pipeSpeedup(4, 1e6) - 4) < 1e-4);
  assert.equal(amdahl(0.5, 2), 1 / 0.75);
  assert.ok(Math.abs(amdahl(0.9, 1e9) - 10) < 1e-6);
});

test("floating-point add segments: 0.9504e3 + 0.8200e2", () => {
  const s = fpAdd({ m: 0.9504, e: 3 }, { m: 0.82, e: 2 });
  assert.equal(s.diff, 1);
  assert.deepEqual(s.aligned, { m: 0.082, e: 3 });
  assert.deepEqual(s.sum, { m: 1.0324, e: 3 });
  assert.deepEqual(s.norm, { m: 0.10324, e: 4 });
  assert.deepEqual(fpAdd({ m: 0.5, e: 1 }, { m: -0.45, e: 1 }).norm, { m: 0.5, e: 0 }); // left normalize
});

test("2-bit predictor beats 1-bit on a loop branch", () => {
  const loop = Array.from({ length: 16 }, (_, i) => i % 4 !== 3); // T T T N, four times
  const hits = (k: "2bit" | "1bit" | "nt") => predict(loop, k).filter((s) => s.hit).length;
  assert.equal(hits("2bit"), 10);
  assert.equal(hits("1bit"), 8);
  assert.equal(hits("nt"), 4);
  assert.deepEqual(predict([true, true, false], "2bit").map((s) => s.state), [0, 1, 2]);
});

const I = (text: string, writes: string[], reads: string[], extra: Partial<PInstr> = {}): PInstr => ({ text, writes, reads, ...extra });

test("delay slots filled with independent instructions (the textbook order)", () => {
  const prog = [
    I("Load R1", ["R1"], []),
    I("Increment R2", ["R2"], ["R2"]),
    I("Add R3 + R4", ["R3"], ["R3", "R4"]),
    I("Subtract R6 − R5", ["R6"], ["R6", "R5"]),
    I("Branch to X", [], [], { branch: true }),
  ];
  const r = fillDelaySlots(prog, 2);
  assert.deepEqual(r.filled.map((p) => p.text), ["Load R1", "Increment R2", "Branch to X", "Add R3 + R4", "Subtract R6 − R5"]);
  assert.equal(r.withNops.length, 7);
  // the branch depends on R2, and Add depends on R2 → neither moves past it
  const dep = [I("Increment R2", ["R2"], ["R2"]), I("Add R3 + R2", ["R3"], ["R3", "R2"]), I("Branch if R2 = 0", [], ["R2"], { branch: true })];
  const d = fillDelaySlots(dep, 1);
  assert.deepEqual(d.filled.map((p) => p.text), ["Increment R2", "Branch if R2 = 0", "Add R3 + R2"]);
  assert.equal(fillDelaySlots(dep.slice(0, 1).concat(dep[2]), 1).moved, 0);
});

test("delayed load inserts one NOP before a use", () => {
  const prog = [I("Load R1", ["R1"], [], { load: true }), I("Load R2", ["R2"], [], { load: true }), I("Add R1 + R2", ["R3"], ["R1", "R2"]), I("Store R3", [], ["R3"])];
  assert.deepEqual(delayLoads(prog).map((p) => p.text), ["Load R1", "Load R2", "No-operation", "Add R1 + R2", "Store R3"]);
});

test("interleaved memory: stride 1 streams, stride m collides", () => {
  const seq = interleave([0, 1, 2, 3, 4, 5, 6, 7], 4, 4);
  assert.deepEqual(seq.map((a) => a.start), [0, 1, 2, 3, 4, 5, 6, 7]);
  const bad = interleave([0, 4, 8, 12], 4, 4);
  assert.deepEqual(bad.map((a) => a.start), [0, 4, 8, 12]);
});
