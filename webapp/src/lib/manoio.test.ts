import assert from "node:assert/strict";
import { test } from "node:test";
import { INTERRUPT, POLLING, boot, step, typeKey, type IoState } from "./manoio.ts";

const run = (s: IoState, n: number) => {
  for (let k = 0; k < n; k++) s = step(s).s;
  return s;
};

test("polling program echoes a key", () => {
  let s = run(boot(POLLING, true, 2), 6); // spins on SKI / BUN
  assert.equal(s.pc === 2 || s.pc === 3, true);
  s = typeKey(s, 65);
  s = run(s, 12);
  assert.equal(s.printed, "A");
  assert.equal(s.fgi, false);
});

test("interrupt cycle saves PC in M[0], jumps to 1 and clears IEN", () => {
  let s = run(boot(INTERRUPT, false, 2), 5); // ION then a few loop instructions
  assert.equal(s.ien, true);
  s = typeKey(s, 66);
  s = step(s).s; // instruction during which R is set
  assert.equal(s.r, true);
  const ret = s.pc;
  const r = step(s);
  assert.equal(r.kind, "interrupt");
  assert.equal(r.s.mem[0], ret);
  assert.equal(r.s.pc, 1);
  assert.equal(r.s.ien, false);
  s = run(r.s, 9); // BUN 10, then the service routine through BUN 0 I
  assert.equal(s.mem[23], 66);
  assert.equal(s.pc, ret);
  assert.equal(s.ien, true);
  assert.equal(s.r, false); // ION's own execute phase still saw IEN = 0
});

test("count keeps going between interrupts", () => {
  const s = run(boot(INTERRUPT, false, 2), 40);
  assert.ok((s.mem[20] as number) >= 9);
});
