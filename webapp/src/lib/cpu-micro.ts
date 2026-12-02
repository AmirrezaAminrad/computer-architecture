/*
 * Mano's microprogrammed control unit (ch. 7): a 128 × 20 control memory,
 * CAR / SBR, and a computer with AC, DR, AR (11 bits), PC (11 bits) and a
 * 2048-word memory. Microinstruction = F1 F2 F3 (3 bits each) CD (2) BR (2) AD (7).
 * Macro instruction = I (bit 15) opcode (bits 14-11) address (bits 10-0).
 */

export const F1 = ["NOP", "ADD", "CLRAC", "INCAC", "DRTAC", "DRTAR", "PCTAR", "WRITE"];
export const F2 = ["NOP", "SUB", "OR", "AND", "READ", "ACTDR", "INCDR", "PCTDR"];
export const F3 = ["NOP", "XOR", "COM", "SHL", "SHR", "INCPC", "ARTPC", "—"];
export const CD = ["U", "I", "S", "Z"];
export const BR = ["JMP", "CALL", "RET", "MAP"];

export const MICRO_RTL: Record<string, string> = {
  ADD: "AC ← AC + DR", CLRAC: "AC ← 0", INCAC: "AC ← AC + 1", DRTAC: "AC ← DR", DRTAR: "AR ← DR(0-10)",
  PCTAR: "AR ← PC", WRITE: "M[AR] ← DR", SUB: "AC ← AC − DR", OR: "AC ← AC ∨ DR", AND: "AC ← AC ∧ DR",
  READ: "DR ← M[AR]", ACTDR: "DR ← AC", INCDR: "DR ← DR + 1", PCTDR: "DR(0-10) ← PC", XOR: "AC ← AC ⊕ DR",
  COM: "AC ← AC′", SHL: "AC ← shl AC", SHR: "AC ← shr AC", INCPC: "PC ← PC + 1", ARTPC: "PC ← AR",
};
export const CD_MEANING = ["always 1", "DR(15): indirect bit", "AC(15): sign", "AC = 0"];
export const BR_MEANING = [
  "if cond: CAR ← AD, else CAR ← CAR + 1",
  "if cond: SBR ← CAR + 1, CAR ← AD, else CAR ← CAR + 1",
  "CAR ← SBR",
  "CAR(2-5) ← DR(11-14), other bits 0",
];

export const MACRO_OPS = ["ADD", "BRANCH", "STORE", "EXCHANGE"];

export interface MicroInstr {
  addr: number;
  label: string | null;
  ops: string[]; // up to one name from each of F1, F2, F3
  cd: number;
  br: number;
  ad: number;
  adSym: string; // symbolic AD as written: a label, NEXT, or ""
  f: [number, number, number];
  word: number; // 20-bit binary microinstruction
}

// Mano's symbolic microprogram: [address, label, micro-ops, CD, BR, AD]
const SRC: [number, string | null, string, string, string, string][] = [
  [0, "ADD", "NOP", "I", "CALL", "INDRCT"],
  [1, null, "READ", "U", "JMP", "NEXT"],
  [2, null, "ADD", "U", "JMP", "FETCH"],
  [4, "BRANCH", "NOP", "S", "JMP", "OVER"],
  [5, null, "NOP", "U", "JMP", "FETCH"],
  [6, "OVER", "NOP", "I", "CALL", "INDRCT"],
  [7, null, "ARTPC", "U", "JMP", "FETCH"],
  [8, "STORE", "NOP", "I", "CALL", "INDRCT"],
  [9, null, "ACTDR", "U", "JMP", "NEXT"],
  [10, null, "WRITE", "U", "JMP", "FETCH"],
  [12, "EXCHANGE", "NOP", "I", "CALL", "INDRCT"],
  [13, null, "READ", "U", "JMP", "NEXT"],
  [14, null, "ACTDR,DRTAC", "U", "JMP", "NEXT"],
  [15, null, "WRITE", "U", "JMP", "FETCH"],
  [64, "FETCH", "PCTAR", "U", "JMP", "NEXT"],
  [65, null, "READ,INCPC", "U", "JMP", "NEXT"],
  [66, null, "DRTAR", "U", "MAP", ""],
  [67, "INDRCT", "READ", "U", "JMP", "NEXT"],
  [68, null, "DRTAR", "U", "RET", ""],
];

function build(): MicroInstr[] {
  const labels = new Map(SRC.filter((r) => r[1]).map((r) => [r[1]!, r[0]]));
  return SRC.map(([addr, label, opsStr, cd, br, adSym]) => {
    const ops = opsStr.split(",").filter((o) => o !== "NOP");
    const f: [number, number, number] = [0, 0, 0];
    for (const o of ops) {
      const k = [F1, F2, F3].findIndex((t) => t.includes(o));
      if (k < 0 || f[k]) throw new Error(`bad micro-op ${o}`);
      f[k] = [F1, F2, F3][k].indexOf(o);
    }
    const ad = adSym === "NEXT" ? addr + 1 : adSym ? labels.get(adSym)! : 0;
    const c = CD.indexOf(cd);
    const b = BR.indexOf(br);
    const word = (f[0] << 17) | (f[1] << 14) | (f[2] << 11) | (c << 9) | (b << 7) | ad;
    return { addr, label, ops: ops.length ? ops : ["NOP"], cd: c, br: b, ad, adSym, f, word };
  });
}

export const MICROPROGRAM = build();
export const microAt = (car: number) => MICROPROGRAM.find((m) => m.addr === car) ?? null;
export const bits = (n: number, w: number) => n.toString(2).padStart(w, "0");

export interface MicroCpu {
  CAR: number;
  SBR: number;
  AC: number;
  DR: number;
  AR: number;
  PC: number;
  mem: number[];
  micro: number; // microinstructions executed
}

export interface MicroTick {
  car: number;
  instr: MicroInstr;
  rtl: string[];
  cond: boolean;
  next: string; // how CAR was formed, e.g. "CAR ← AD = 0000011"
}

export const macro = (op: number, addr: number, ind = false) => ((ind ? 1 : 0) << 15) | (op << 11) | (addr & 0x7ff);
export const disasmMacro = (w: number) => `${MACRO_OPS[(w >> 11) & 0xf] ?? "?"} ${(w & 0x7ff).toString(16).toUpperCase().padStart(3, "0")}${w & 0x8000 ? " I" : ""}`;

export function microReset(mem: number[], start = 0): MicroCpu {
  return { CAR: 64, SBR: 0, AC: 0, DR: 0, AR: 0, PC: start, mem: Array.from({ length: 2048 }, (_, i) => (mem[i] ?? 0) & 0xffff), micro: 0 };
}

/** One microinstruction. All micro-ops read the values from before the clock, as the hardware does. Returns a new state. */
export function microStep(s: MicroCpu): { next: MicroCpu; tick: MicroTick } {
  const instr = microAt(s.CAR);
  if (!instr) throw new Error(`no microinstruction at ${s.CAR}`);
  const n: MicroCpu = { ...s, mem: s.mem.slice(), micro: s.micro + 1 };
  const rtl: string[] = [];
  for (const op of instr.ops) {
    if (op === "NOP") continue;
    rtl.push(MICRO_RTL[op]);
    switch (op) {
      case "ADD": n.AC = (s.AC + s.DR) & 0xffff; break;
      case "CLRAC": n.AC = 0; break;
      case "INCAC": n.AC = (s.AC + 1) & 0xffff; break;
      case "DRTAC": n.AC = s.DR; break;
      case "DRTAR": n.AR = s.DR & 0x7ff; break;
      case "PCTAR": n.AR = s.PC; break;
      case "WRITE": n.mem[s.AR] = s.DR; break;
      case "SUB": n.AC = (s.AC - s.DR) & 0xffff; break;
      case "OR": n.AC = s.AC | s.DR; break;
      case "AND": n.AC = s.AC & s.DR; break;
      case "READ": n.DR = s.mem[s.AR]; break;
      case "ACTDR": n.DR = s.AC; break;
      case "INCDR": n.DR = (s.DR + 1) & 0xffff; break;
      case "PCTDR": n.DR = (s.DR & 0xf800) | s.PC; break;
      case "XOR": n.AC = s.AC ^ s.DR; break;
      case "COM": n.AC = ~s.AC & 0xffff; break;
      case "SHL": n.AC = (s.AC << 1) & 0xffff; break;
      case "SHR": n.AC = s.AC >> 1; break;
      case "INCPC": n.PC = (s.PC + 1) & 0x7ff; break;
      case "ARTPC": n.PC = s.AR; break;
    }
  }
  const cond = [true, !!(s.DR & 0x8000), !!(s.AC & 0x8000), s.AC === 0][instr.cd];
  let next: string;
  switch (instr.br) {
    case 0:
      n.CAR = cond ? instr.ad : s.CAR + 1;
      next = cond ? `CAR ← AD` : `CAR ← CAR + 1`;
      break;
    case 1:
      if (cond) {
        n.SBR = s.CAR + 1;
        n.CAR = instr.ad;
        next = `SBR ← CAR + 1, CAR ← AD`;
      } else {
        n.CAR = s.CAR + 1;
        next = `CAR ← CAR + 1`;
      }
      break;
    case 2:
      n.CAR = s.SBR;
      next = `CAR ← SBR`;
      break;
    default:
      n.CAR = ((s.DR >> 11) & 0xf) << 2;
      next = `CAR ← 0·DR(11-14)·00`;
  }
  return { next: n, tick: { car: s.CAR, instr, rtl, cond, next } };
}

/** Runs microinstructions until CAR is back at FETCH after a routine, i.e. one macro instruction. */
export function microInstruction(s: MicroCpu): { next: MicroCpu; ticks: MicroTick[] } {
  const ticks: MicroTick[] = [];
  let cur = s;
  let leftFetch = false;
  for (let g = 0; g < 16; g++) {
    const r = microStep(cur);
    ticks.push(r.tick);
    cur = r.next;
    if (cur.CAR < 64) leftFetch = true;
    if (leftFetch && cur.CAR === 64) break;
  }
  return { next: cur, ticks };
}

/** Demo macro program: every routine once, with direct and indirect addresses. */
export const MICRO_DEMO: { mem: number[]; length: number; data: number[] } = (() => {
  const mem: number[] = [];
  const prog = [
    macro(3, 0x40), // EXCHANGE 040   AC ↔ M[040]
    macro(0, 0x41), // ADD 041
    macro(2, 0x42), // STORE 042
    macro(1, 0x05), // BRANCH 005     taken: AC < 0
    macro(0, 0x41), // ADD 041        skipped
    macro(0, 0x43, true), // ADD 043 I    M[043] = 044 → M[044]
    macro(2, 0x45), // STORE 045
    macro(1, 0x00), // BRANCH 000     not taken: AC ≥ 0
  ];
  prog.forEach((w, i) => (mem[i] = w));
  mem[0x40] = 7;
  mem[0x41] = (-10) & 0xffff;
  mem[0x43] = 0x44;
  mem[0x44] = 5;
  return { mem, length: prog.length, data: [0x40, 0x41, 0x42, 0x43, 0x44, 0x45] };
})();
