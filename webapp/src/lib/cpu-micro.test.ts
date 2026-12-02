import assert from "node:assert/strict";
import { test } from "node:test";
import { MICRO_DEMO, bits, microAt, microInstruction, microReset, microStep } from "./cpu-micro.ts";

const word = (car: number) => bits(microAt(car)!.word, 20).replace(/^(...)(...)(...)(..)(..)(.......)$/, "$1 $2 $3 $4 $5 $6");

test("binary microprogram, fields F1 F2 F3 CD BR AD", () => {
  assert.equal(word(64), "110 000 000 00 00 1000001"); // FETCH: PCTAR U JMP NEXT
  assert.equal(word(65), "000 100 101 00 00 1000010"); // READ, INCPC U JMP NEXT
  assert.equal(word(66), "101 000 000 00 11 0000000"); // DRTAR U MAP
  assert.equal(word(0), "000 000 000 01 01 1000011"); // ADD: NOP I CALL INDRCT
  assert.equal(word(4), "000 000 000 10 00 0000110"); // BRANCH: NOP S JMP OVER
  assert.equal(word(14), "100 101 000 00 00 0001111"); // ACTDR, DRTAC U JMP NEXT
  assert.equal(word(68), "101 000 000 00 10 0000000"); // DRTAR U RET
});

test("fetch maps the opcode to routine address 4 × opcode", () => {
  const s = microReset([0x1800 | 0x7]); // EXCHANGE 007: opcode 0011
  let r = microStep(s); // 64
  r = microStep(r.next); // 65
  r = microStep(r.next); // 66 MAP
  assert.equal(r.next.CAR, 12);
  assert.equal(r.next.AR, 7);
  assert.equal(r.next.PC, 1);
});

test("indirect address uses CALL / RET through SBR", () => {
  const mem: number[] = [];
  mem[0] = 0x8000 | 0x20; // ADD 020 I
  mem[0x20] = 0x30;
  mem[0x30] = 9;
  const { next, ticks } = microInstruction(microReset(mem));
  assert.deepEqual(ticks.map((t) => t.car), [64, 65, 66, 0, 67, 68, 1, 2]);
  assert.equal(ticks[3].next, "SBR ← CAR + 1, CAR ← AD");
  assert.equal(next.AC, 9);
  assert.equal(next.CAR, 64);
});

test("EXCHANGE swaps AC and memory in one microinstruction", () => {
  const mem: number[] = [];
  mem[0] = (3 << 11) | 0x10;
  mem[0x10] = 0x1234;
  const s = { ...microReset(mem), AC: 0x0abc };
  const { next } = microInstruction(s);
  assert.deepEqual([next.AC, next.mem[0x10]], [0x1234, 0x0abc]);
});

test("demo program runs every routine", () => {
  let s = microReset(MICRO_DEMO.mem);
  const pcs: number[] = [];
  while (s.PC < MICRO_DEMO.length) {
    pcs.push(s.PC);
    s = microInstruction(s).next;
  }
  assert.deepEqual(pcs, [0, 1, 2, 3, 5, 6, 7]); // the BRANCH at 3 skips 4
  assert.equal(s.mem[0x42], 0xfffd); // 7 − 10
  assert.equal(s.mem[0x45], 2); // −3 + M[M[043]] = −3 + 5
  assert.equal(s.mem[0x40], 0); // exchanged out
});
