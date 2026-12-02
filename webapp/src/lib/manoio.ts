// A pocket model of Mano's basic computer I/O: keyboard (INPR, FGI), printer (OUTR, FGO), IEN and the interrupt cycle.
// Independent of any full emulator: just enough instructions to run the polling and interrupt programs.
export type Op = "LDA" | "STA" | "ADD" | "BUN" | "CLA" | "INP" | "OUT" | "SKI" | "SKO" | "ION" | "IOF" | "HLT";
export interface Instr {
  op: Op;
  addr?: number;
  ind?: boolean;
  note?: string;
}
export type Word = Instr | number;

export interface IoState {
  pc: number;
  ac: number;
  mem: Word[];
  fgi: boolean;
  fgo: boolean;
  ien: boolean;
  r: boolean;
  inpr: number;
  outr: number;
  printerBusy: number; // steps until the printer finishes the current character
  online: boolean; // printer attached: when idle it raises FGO
  printed: string;
  halted: boolean;
  lost: number; // keys typed while FGI was still 1 (overwritten)
}

export const MEM_SIZE = 24;
export const PRINT_STEPS = 3;

export function boot(program: Word[], online: boolean, startPc: number): IoState {
  const mem: Word[] = Array.from({ length: MEM_SIZE }, (_, i) => program[i] ?? 0);
  return { pc: startPc, ac: 0, mem, fgi: false, fgo: online, ien: false, r: false, inpr: 0, outr: 0, printerBusy: 0, online, printed: "", halted: false, lost: 0 };
}

export function typeKey(s: IoState, ch: number): IoState {
  return { ...s, inpr: ch & 0xff, fgi: true, lost: s.lost + (s.fgi ? 1 : 0) };
}

const word = (w: Word) => (typeof w === "number" ? w : 0);

export type StepKind = "instr" | "interrupt";

/** One instruction, or the interrupt cycle if R = 1. */
export function step(s0: IoState): { s: IoState; kind: StepKind; skipped?: boolean } {
  if (s0.halted) return { s: s0, kind: "instr" };
  const s: IoState = { ...s0, mem: [...s0.mem] };
  // printer works in the background, one tick per step
  if (s.printerBusy > 0 && --s.printerBusy === 0) {
    s.printed += String.fromCharCode(s.outr);
    s.fgo = true;
  }
  if (s.r) {
    // RT0: AR←0, TR←PC · RT1: M[0]←TR, PC←0 · RT2: PC←PC+1, IEN←0, R←0
    s.mem[0] = s.pc;
    s.pc = 1;
    s.ien = false;
    s.r = false;
    return { s, kind: "interrupt" };
  }
  const flagsBefore = s0.fgi || s0.fgo;
  const ienBefore = s0.ien;
  const w = s.mem[s.pc];
  s.pc = (s.pc + 1) % MEM_SIZE;
  let skipped = false;
  if (typeof w === "number") s.halted = true; // data executed as code: stop
  else {
    const ea = w.addr === undefined ? 0 : w.ind ? word(s.mem[w.addr]) % MEM_SIZE : w.addr;
    switch (w.op) {
      case "LDA": s.ac = word(s.mem[ea]); break;
      case "STA": s.mem[ea] = s.ac; break;
      case "ADD": s.ac = (s.ac + word(s.mem[ea])) & 0xffff; break;
      case "BUN": s.pc = ea; break;
      case "CLA": s.ac = 0; break;
      case "INP": s.ac = (s.ac & 0xff00) | s.inpr; s.fgi = false; break;
      case "OUT":
        s.outr = s.ac & 0xff;
        s.fgo = false;
        if (s.online) s.printerBusy = PRINT_STEPS;
        break;
      case "SKI": if (s.fgi) { s.pc = (s.pc + 1) % MEM_SIZE; skipped = true; } break;
      case "SKO": if (s.fgo) { s.pc = (s.pc + 1) % MEM_SIZE; skipped = true; } break;
      case "ION": s.ien = true; break;
      case "IOF": s.ien = false; break;
      case "HLT": s.halted = true; break;
    }
  }
  // R is set during the execute phase, so it sees IEN and the flags as they were when the instruction began
  if (ienBefore && flagsBefore) s.r = true;
  return { s, kind: "instr", skipped };
}

const I = (op: Op, addr?: number, ind?: boolean, note?: string): Instr => ({ op, addr, ind, note });

/** Echo with polling: wait for a key, read it, wait for the printer, print it. */
export const POLLING: Word[] = [
  0, 0,
  I("SKI", undefined, false, "key typed? then skip"),
  I("BUN", 2, false, "no: keep polling"),
  I("INP", undefined, false, "AC ← INPR, FGI ← 0"),
  I("SKO", undefined, false, "printer ready? then skip"),
  I("BUN", 5, false, "no: keep polling"),
  I("OUT", undefined, false, "OUTR ← AC, FGO ← 0"),
  I("BUN", 2, false, "next character"),
];

/** Interrupt-driven input: the main program counts while the service routine stores each key. */
export const INTERRUPT: Word[] = [
  0,
  I("BUN", 10, false, "interrupt vector → service routine"),
  I("ION", undefined, false, "enable interrupts"),
  I("LDA", 20, false, "main: AC ← COUNT"),
  I("ADD", 21, false, "AC ← AC + 1"),
  I("STA", 20, false, "COUNT ← AC"),
  I("BUN", 3, false, "loop"),
  0, 0, 0,
  I("STA", 22, false, "save AC"),
  I("SKI", undefined, false, "was it the keyboard?"),
  I("BUN", 16, false, "no: skip input"),
  I("CLA"),
  I("INP", undefined, false, "AC ← INPR, FGI ← 0"),
  I("STA", 23, false, "KEY ← AC"),
  I("LDA", 22, false, "restore AC"),
  I("ION", undefined, false, "re-enable interrupts"),
  I("BUN", 0, true, "return: PC ← M[0]"),
  0,
  0, 1, 0, 0, // 20 COUNT, 21 ONE, 22 SAVE, 23 KEY
];
