import assert from "node:assert/strict";
import { test } from "node:test";
import { assembleMano, MANO_EXAMPLES } from "../../../Logic Sim/src/lib/mano.ts";
import { MANO_PRESETS, assemble, clock, disasm, feedInput, load, reset, run, runInstruction, type Mano } from "./mano.ts";

const preset = (id: string) => MANO_PRESETS.find((p) => p.id === id)!;
const sym = (src: string, name: string) => assemble(src).symbols.find((s) => s.name === name)!.addr;

/** Machine with one instruction word at 0x010, AC/E given, then run one instruction. */
function exec(word: number, setup: Partial<Mano> = {}, mem: Record<number, number> = {}): Mano {
  const words: number[] = [];
  words[0x010] = word;
  for (const [a, v] of Object.entries(mem)) words[Number(a)] = v;
  const m = reset(words, { PC: 0x010 });
  Object.assign(m, setup);
  runInstruction(m);
  return m;
}

test("fetch and decode are T0–T2 with Mano's transfers", () => {
  const m = reset([], { PC: 0x020 });
  m.mem[0x020] = 0x1123; // ADD 123
  const t0 = clock(m);
  assert.deepEqual([t0.cond, t0.rtl], ["R'T0", ["AR ← PC"]]);
  assert.equal(m.AR, 0x020);
  const t1 = clock(m);
  assert.equal(t1.cond, "R'T1");
  assert.equal(m.IR, 0x1123);
  assert.equal(m.PC, 0x021);
  clock(m);
  assert.deepEqual([m.D, m.AR, m.I, m.SC], [1, 0x123, 0, 3]);
});

test("memory-reference instructions", () => {
  assert.equal(exec(0x0100, { AC: 0x0ff0 }, { 0x100: 0x3c3c }).AC, 0x0c30); // AND
  const add = exec(0x1100, { AC: 0xffff }, { 0x100: 0x0002 });
  assert.deepEqual([add.AC, add.E], [0x0001, 1]); // ADD with carry out
  assert.equal(exec(0x2100, {}, { 0x100: 0xbeef }).AC, 0xbeef); // LDA
  assert.equal(exec(0x3100, { AC: 0x1234 }).mem[0x100], 0x1234); // STA
  assert.equal(exec(0x4321).PC, 0x321); // BUN
  const bsa = exec(0x5100);
  assert.deepEqual([bsa.mem[0x100], bsa.PC], [0x011, 0x101]); // BSA stores return address, PC = EA + 1
  const isz = exec(0x6100, {}, { 0x100: 0xffff });
  assert.deepEqual([isz.mem[0x100], isz.PC], [0x0000, 0x012]); // ISZ wraps to 0 and skips
  assert.equal(exec(0x6100, {}, { 0x100: 5 }).PC, 0x011);
  // clocks per instruction: AND/ADD/LDA 6, STA/BUN 5, BSA 6, ISZ 7
  assert.equal(exec(0x3100).clocks, 5);
  assert.equal(exec(0x6100).clocks, 7);
});

test("indirect address goes through M[AR] at T3", () => {
  const m = exec(0xa100, {}, { 0x100: 0x0200, 0x200: 0x4444 }); // LDA 100 I
  assert.equal(m.AC, 0x4444);
  assert.equal(m.AR, 0x200);
});

test("register-reference instructions", () => {
  assert.equal(exec(0x7800, { AC: 9 }).AC, 0); // CLA
  assert.equal(exec(0x7400, { E: 1 }).E, 0); // CLE
  assert.equal(exec(0x7200, { AC: 0x00ff }).AC, 0xff00); // CMA
  assert.equal(exec(0x7100, { E: 0 }).E, 1); // CME
  const cir = exec(0x7080, { AC: 0x0003, E: 0 });
  assert.deepEqual([cir.AC, cir.E], [0x0001, 1]); // CIR
  const cil = exec(0x7040, { AC: 0x8001, E: 1 });
  assert.deepEqual([cil.AC, cil.E], [0x0003, 1]); // CIL
  assert.equal(exec(0x7020, { AC: 0xffff }).AC, 0); // INC
  assert.equal(exec(0x7010, { AC: 5 }).PC, 0x012); // SPA skips on positive
  assert.equal(exec(0x7010, { AC: 0x8000 }).PC, 0x011);
  assert.equal(exec(0x7008, { AC: 0x8000 }).PC, 0x012); // SNA
  assert.equal(exec(0x7004, { AC: 0 }).PC, 0x012); // SZA
  assert.equal(exec(0x7002, { E: 0 }).PC, 0x012); // SZE
  const hlt = exec(0x7001);
  assert.equal(hlt.S, 0); // HLT
  assert.equal(hlt.clocks, 4); // register-reference: T0–T3
});

test("input-output instructions", () => {
  assert.deepEqual(
    (({ AC, FGI }) => [AC, FGI])(exec(0xf800, { AC: 0x1200, INPR: 0x41, FGI: 1 })),
    [0x1241, 0],
  ); // INP
  const out = exec(0xf400, { AC: 0x0158 });
  assert.deepEqual([out.OUTR, out.FGO], [0x58, 0]); // OUT
  assert.equal(exec(0xf200, { FGI: 1 }).PC, 0x012); // SKI
  assert.equal(exec(0xf100, { FGO: 1 }).PC, 0x012); // SKO
  assert.equal(exec(0xf100, { FGO: 0 }).PC, 0x011);
  assert.equal(exec(0xf080).IEN, 1); // ION
  assert.equal(exec(0xf040, { IEN: 1 }).IEN, 0); // IOF
});

test("interrupt cycle RT0–RT2 saves PC in M[0] and jumps to 1", () => {
  const m = reset([], { PC: 0x050, IEN: 1, FGI: 1, FGO: 0 });
  m.mem[0x050] = 0x7020; // INC
  const ticks = runInstruction(m);
  assert.ok(ticks[3].rtl.includes("R ← 1")); // raised during T3 of the running instruction
  assert.equal(m.R, 1);
  const cyc = runInstruction(m);
  assert.deepEqual(cyc.map((t) => t.cond), ["RT0", "RT1", "RT2"]);
  assert.deepEqual([m.mem[0], m.PC, m.IEN, m.R, m.SC], [0x051, 0x001, 0, 0, 0]);
});

test("an idle printer (FGO = 1) interrupts too, so presets can start with FGO = 0", () => {
  const m = reset([], { IEN: 1 }); // FGO defaults to 1
  m.mem[0] = 0x7020;
  runInstruction(m);
  assert.equal(m.R, 1);
});

test("assembler: the deck's add program, pass 1 and pass 2", () => {
  const a = assemble(preset("add").src);
  assert.deepEqual(a.errors, []);
  assert.deepEqual(a.symbols.map((s) => [s.name, s.addr]), [["A", 4], ["B", 5], ["C", 6]]);
  assert.deepEqual(a.mem.slice(0, 7), [0x2004, 0x1005, 0x3006, 0x7001, 0x0053, 0xffe9, 0x0000]);
  assert.equal(assemble("ORG 0\nADD B I\nB, DEC 0\nEND").mem[0], 0x9001);
  assert.equal(assemble("      ORG 0\n      ADD B I\n      HLT\n      HLT\n      HLT\n      HLT\nB,    HEX 0\n      END").mem[0], 0x9005); // the pass-2 example
});

test("assembler errors", () => {
  const codes = (src: string) => assemble(src).errors.map((e) => e.code);
  assert.deepEqual(codes("FOO X"), ["unknown-op"]);
  assert.deepEqual(codes("LDA ZZZ"), ["unknown-symbol"]);
  assert.deepEqual(codes("A, HLT\nA, HLT"), ["dup-label"]);
  assert.deepEqual(codes("LDA"), ["missing-operand"]);
  assert.deepEqual(codes("DEC 70000"), ["bad-number"]);
  assert.deepEqual(codes("CLA X"), ["extra-operand"]);
});

test("disassembler", () => {
  assert.equal(disasm(0x932e), "ADD 32E I");
  assert.equal(disasm(0x7001), "HLT");
  assert.equal(disasm(0xf080), "ION");
});

test("deck: add two numbers gives 003C", () => {
  const { m } = load(preset("add").src);
  run(m);
  assert.equal(m.mem[6], 0x003c);
});

test("deck: sum of 1..100 with pointer and counter", () => {
  const p = preset("sum");
  const { m } = load(p.src);
  run(m);
  assert.equal(m.mem[sym(p.src, "SUM")], 5050);
  assert.equal(m.mem[sym(p.src, "CTR")], 0);
});

test("deck: 15 × 11 by shift and add = 00A5", () => {
  const p = preset("mul");
  const { m } = load(p.src);
  run(m);
  assert.equal(m.mem[sym(p.src, "P")], 0x00a5);
});

test("deck: OR via AND and CMA", () => {
  const p = preset("or");
  const { m } = load(p.src);
  run(m);
  assert.equal(m.mem[sym(p.src, "C")], 0x5a0f | 0x0ff0);
});

test("deck: SH4 subroutine 1234 → 2340, 4321 → 3210", () => {
  const p = preset("sub");
  const a = assemble(p.src);
  assert.equal(sym(p.src, "SH4"), 0x109);
  const { m } = load(p.src);
  run(m);
  assert.equal(m.mem[sym(p.src, "X")], 0x2340);
  assert.equal(m.mem[sym(p.src, "Y")], 0x3210);
  assert.equal(m.mem[0x109], 0x105); // last return address
  assert.equal(a.errors.length, 0);
});

test("deck: polling input echoes the key", () => {
  const p = preset("io");
  const { m } = load(p.src);
  run(m, 40); // spins in SKI / BUN CIF
  assert.equal(m.S, 1);
  feedInput(m, 0x41);
  run(m);
  assert.equal(m.mem[sym(p.src, "CHR")], 0x41);
  assert.deepEqual(m.out, [0x41]);
});

test("deck: interrupt-driven input", () => {
  const p = preset("int");
  const { m } = load(p.src, p.init);
  run(m, 60);
  assert.equal(m.S, 1);
  feedInput(m, 0x5a);
  run(m);
  assert.equal(m.S, 0);
  assert.equal(m.mem[sym(p.src, "CHR")], 0x5a);
  assert.ok(m.mem[0] >= 0x101 && m.mem[0] <= 0x105); // return address was inside the main loop
});

test("slide exercise: ADD I with PC = 3AF, AC = 7EC3", () => {
  const p = preset("addi");
  const { asm, m } = load(p.src, p.init);
  assert.equal(asm.mem[0x3af], 0x932e);
  assert.equal(m.PC, 0x3af);
  runInstruction(m);
  assert.deepEqual(
    { AR: m.AR, DR: m.DR, AC: m.AC, E: m.E, PC: m.PC, IR: m.IR, SC: m.SC },
    { AR: 0x9ac, DR: 0x8b9f, AC: 0x0a62, E: 1, PC: 0x3b0, IR: 0x932e, SC: 0 },
  );
});

test("every preset assembles cleanly and halts", () => {
  for (const p of MANO_PRESETS) {
    const { asm, m } = load(p.src, p.init);
    assert.deepEqual(asm.errors, [], p.id);
    if (p.id === "io" || p.id === "int") feedInput(m, 0x31);
    run(m);
    assert.equal(m.S, 0, p.id);
  }
});

test("shared Logic Sim programs: both assemblers agree and this machine reaches each expected answer", () => {
  for (const p of MANO_EXAMPLES) {
    const asm = assemble(p.src);
    assert.deepEqual(asm.errors, [], p.id);
    const lds = assembleMano(p.src);
    // the circuit starts at PC = 0, so Logic Sim puts BUN start at 0 for programs that begin elsewhere
    lds.mem.forEach((w, a) => { if (a || !lds.start) assert.equal(asm.mem[a] ?? 0, w, `${p.id} @${a.toString(16)}`); });
    const { m } = load(p.src);
    run(m);
    assert.equal(m.S, 0, `${p.id} halts`);
    for (const [name, v] of Object.entries(p.expect)) assert.equal(m.mem[sym(p.src, name)], v, `${p.id} ${name}`);
  }
});
