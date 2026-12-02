import assert from "node:assert/strict";
import { test } from "node:test";
import { avgHierarchical, avgLevels, avgSimultaneous, avgWithWrites, cpiWithStalls, diskAccess } from "./memperf.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test("simultaneous vs hierarchical", () => {
  near(avgSimultaneous(0.9, 10, 100), 19);
  near(avgHierarchical(0.9, 10, 100), 20);
  near(avgLevels([{ t: 10, h: 0.9 }, { t: 100, h: 0 }], true), 20);
  near(avgLevels([{ t: 10, h: 0.9 }, { t: 100, h: 0 }], false), 19);
  // three levels, hierarchical: 1 + 0.1·(10 + 0.5·100)
  near(avgLevels([{ t: 1, h: 0.9 }, { t: 10, h: 0.5 }, { t: 100, h: 0 }], true), 7);
});

test("write policies", () => {
  const p = { h: 0.9, tc: 1, tm: 10, tb: 40, w: 0.2, d: 0.5 };
  near(avgWithWrites(p, "wt-alloc"), 1 + 4 + 1.8);
  near(avgWithWrites(p, "wt-noalloc"), 1 + 3.2 + 1.8);
  near(avgWithWrites(p, "wb"), 1 + 4 + 2);
});

test("two-level CPI example (recomputed)", () => {
  // 500 MHz → 2 ns cycle; memory 200 ns = 100 cycles; L2 20 ns = 10 cycles
  const noL2 = cpiWithStalls(1, [{ missPerInstr: 0.05, penalty: 100 }]);
  const withL2 = cpiWithStalls(1, [{ missPerInstr: 0.05, penalty: 10 }, { missPerInstr: 0.02, penalty: 100 }]);
  near(noL2, 6);
  near(withL2, 3.5);
  near(Math.round((noL2 / withL2) * 100) / 100, 1.71);
});

test("disk access time", () => {
  const d = diskAccess({ seekMs: 4, rpm: 15000, bytes: 512, trackBytes: 512 * 500, overheadMs: 0.2 });
  near(d.revMs, 4);
  near(d.rotation, 2);
  near(d.transfer, 0.008);
  near(d.total, 6.208);
});
