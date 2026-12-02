/*
 * Mano's Basic Computer (Computer System Architecture, ch. 5–6), React-free.
 *
 * `clock(m)` runs exactly one timing step (one value of the sequence counter
 * SC, i.e. one of T0…T6) and reports the register transfers it performed.
 * `assemble(src)` is the classic two-pass assembler: pass 1 builds the symbol
 * table from the location counter, pass 2 emits 16-bit machine words.
 * All text returned here is RTL / mnemonics, never prose, so it needs no translation.
 */

import { MANO_EXAMPLES } from "../../../Logic Sim/src/lib/mano.ts";

export const MEM_SIZE = 4096;
const W16 = 0xffff;
const A12 = 0x0fff;

export interface Mano {
  mem: number[];
  AR: number; // 12 bits
  PC: number; // 12 bits
  DR: number;
  AC: number;
  IR: number;
  TR: number;
  INPR: number; // 8 bits
  OUTR: number; // 8 bits
  SC: number; // sequence counter: the next clock runs T[SC]
  D: number; // decoded opcode IR(12-14), valid from T2
  I: number;
  E: number;
  R: number; // interrupt flip-flop
  IEN: number;
  FGI: number;
  FGO: number;
  S: number; // start/stop: 1 while running, HLT clears it
  clocks: number;
  instrs: number;
  out: number[]; // characters the output device has printed
  printing: number; // 1 between OUT and the printer finishing
}

export type Phase = "fetch" | "decode" | "indirect" | "execute" | "interrupt" | "halted";

export interface Tick {
  t: number; // which T this clock was
  cond: string; // control function, e.g. "R'T0", "D1T5", "r·B7"
  phase: Phase;
  rtl: string[]; // register transfers done this clock
  signals: string[]; // control inputs asserted (bus select, LD/INR/CLR, READ/WRITE)
  changed: string[]; // registers, flags and "M[xxx]" cells whose value changed
  done: boolean; // SC was cleared: the instruction (or interrupt cycle) is over
}

export type Init = Partial<Pick<Mano, "AC" | "PC" | "E" | "IEN" | "FGI" | "FGO" | "INPR">>;

export function reset(mem: number[] = [], init: Init = {}): Mano {
  const m: Mano = {
    mem: Array.from({ length: MEM_SIZE }, (_, i) => (mem[i] ?? 0) & W16),
    AR: 0, PC: 0, DR: 0, AC: 0, IR: 0, TR: 0, INPR: 0, OUTR: 0,
    SC: 0, D: 0, I: 0, E: 0, R: 0, IEN: 0, FGI: 0, FGO: 1, S: 1,
    clocks: 0, instrs: 0, out: [], printing: 0,
  };
  return Object.assign(m, init);
}

export const cloneMano = (m: Mano): Mano => ({ ...m, mem: m.mem.slice(), out: m.out.slice() });

export const h3 = (n: number) => (n & A12).toString(16).toUpperCase().padStart(3, "0");
export const h4 = (n: number) => (n & W16).toString(16).toUpperCase().padStart(4, "0");

/* ───────────── instruction set ───────────── */

export const MRI: Record<string, number> = { AND: 0, ADD: 1, LDA: 2, STA: 3, BUN: 4, BSA: 5, ISZ: 6 };
export const MRI_NAMES = Object.keys(MRI);
export const RRI: Record<string, number> = {
  CLA: 0x7800, CLE: 0x7400, CMA: 0x7200, CME: 0x7100, CIR: 0x7080, CIL: 0x7040,
  INC: 0x7020, SPA: 0x7010, SNA: 0x7008, SZA: 0x7004, SZE: 0x7002, HLT: 0x7001,
};
export const IOI: Record<string, number> = { INP: 0xf800, OUT: 0xf400, SKI: 0xf200, SKO: 0xf100, ION: 0xf080, IOF: 0xf040 };

/** RTL meaning of each mnemonic, as Mano's instruction table gives it. */
export const MEANING: Record<string, string> = {
  AND: "AC ← AC ∧ M[EA]", ADD: "AC ← AC + M[EA], E ← Cout", LDA: "AC ← M[EA]", STA: "M[EA] ← AC",
  BUN: "PC ← EA", BSA: "M[EA] ← PC, PC ← EA + 1", ISZ: "M[EA] ← M[EA] + 1; if 0 skip",
  CLA: "AC ← 0", CLE: "E ← 0", CMA: "AC ← AC′", CME: "E ← E′", CIR: "rotate E·AC right", CIL: "rotate E·AC left",
  INC: "AC ← AC + 1", SPA: "skip if AC > 0", SNA: "skip if AC < 0", SZA: "skip if AC = 0", SZE: "skip if E = 0", HLT: "S ← 0",
  INP: "AC(0-7) ← INPR, FGI ← 0", OUT: "OUTR ← AC(0-7), FGO ← 0", SKI: "skip if FGI = 1", SKO: "skip if FGO = 1",
  ION: "IEN ← 1", IOF: "IEN ← 0",
};

export function disasm(w: number): string {
  w &= W16;
  const op = (w >> 12) & 7;
  if (op !== 7) return `${MRI_NAMES[op]} ${h3(w)}${w & 0x8000 ? " I" : ""}`;
  const table = w & 0x8000 ? IOI : RRI;
  const names = Object.keys(table).filter((k) => (w & table[k] & 0x0fff) !== 0);
  return names.length ? names.join(" ") : w & 0x8000 ? "I/O ?" : "NOP";
}

/* ───────────── one clock ───────────── */

const BUS: Record<string, string> = { AR: "001", PC: "010", DR: "011", AC: "100", IR: "101", TR: "110", M: "111" };
const bus = (src: string) => `S₂S₁S₀=${BUS[src]} (${src === "M" ? "M[AR]" : src})`;

/** Runs one clock (mutating `m`) and reports what happened. */
export function clock(m: Mano): Tick {
  const T = m.SC;
  if (!m.S) return { t: T, cond: "S=0", phase: "halted", rtl: [], signals: [], changed: [], done: true };

  const before = { ...m, mem: undefined as unknown };
  const rtl: string[] = [];
  const sig: string[] = [];
  const memChanged: number[] = [];
  let cond = "";
  let phase: Phase = "execute";
  let done = false;
  const write = (addr: number, v: number) => {
    m.mem[addr & A12] = v & W16;
    memChanged.push(addr & A12);
  };
  const skip = (c: boolean, what: string) => {
    rtl.push(`if (${what}) then PC ← PC + 1`);
    if (c) {
      m.PC = (m.PC + 1) & A12;
      sig.push("INR(PC)");
    }
  };

  // Interrupt request: T0′T1′T2′(IEN)(FGI + FGO): R ← 1 — sampled before this clock's transfers.
  const raiseR = T > 2 && !m.R && m.IEN === 1 && (m.FGI === 1 || m.FGO === 1);

  if (m.R && T < 3) {
    phase = "interrupt";
    if (T === 0) {
      cond = "RT0";
      rtl.push("AR ← 0", "TR ← PC");
      sig.push("CLR(AR)", bus("PC"), "LD(TR)");
      m.AR = 0;
      m.TR = m.PC;
    } else if (T === 1) {
      cond = "RT1";
      rtl.push("M[AR] ← TR", "PC ← 0");
      sig.push(bus("TR"), "WRITE", "CLR(PC)");
      write(m.AR, m.TR);
      m.PC = 0;
    } else {
      cond = "RT2";
      rtl.push("PC ← PC + 1", "IEN ← 0", "R ← 0", "SC ← 0");
      sig.push("INR(PC)", "CLR(IEN)", "CLR(R)", "CLR(SC)");
      m.PC = (m.PC + 1) & A12;
      m.IEN = 0;
      m.R = 0;
      done = true;
    }
  } else if (T === 0) {
    phase = "fetch";
    cond = "R'T0";
    rtl.push("AR ← PC");
    sig.push(bus("PC"), "LD(AR)");
    m.AR = m.PC;
  } else if (T === 1) {
    phase = "fetch";
    cond = "R'T1";
    rtl.push("IR ← M[AR]", "PC ← PC + 1");
    sig.push(bus("M"), "READ", "LD(IR)", "INR(PC)");
    m.IR = m.mem[m.AR];
    m.PC = (m.PC + 1) & A12;
  } else if (T === 2) {
    phase = "decode";
    cond = "R'T2";
    rtl.push("D0…D7 ← decode IR(12-14)", "AR ← IR(0-11)", "I ← IR(15)");
    sig.push(bus("IR"), "LD(AR)");
    m.D = (m.IR >> 12) & 7;
    m.AR = m.IR & A12;
    m.I = (m.IR >> 15) & 1;
  } else if (m.D === 7) {
    // register-reference (I = 0) or input-output (I = 1), all at T3
    done = true;
    const b = m.IR & 0x0fff;
    if (!m.I) {
      cond = "D7I'T3 (r)";
      for (let k = 11; k >= 0; k--) {
        if (!(b & (1 << k))) continue;
        cond = `r·B${k}`;
        switch (k) {
          case 11: rtl.push("AC ← 0"); sig.push("CLR(AC)"); m.AC = 0; break;
          case 10: rtl.push("E ← 0"); sig.push("CLR(E)"); m.E = 0; break;
          case 9: rtl.push("AC ← AC′"); sig.push("COM(AC)", "LD(AC)"); m.AC = ~m.AC & W16; break;
          case 8: rtl.push("E ← E′"); sig.push("COM(E)"); m.E ^= 1; break;
          case 7: {
            rtl.push("AC ← shr AC, AC(15) ← E, E ← AC(0)");
            sig.push("SHR(AC)", "LD(AC)");
            const e = m.AC & 1;
            m.AC = ((m.AC >> 1) | (m.E << 15)) & W16;
            m.E = e;
            break;
          }
          case 6: {
            rtl.push("AC ← shl AC, AC(0) ← E, E ← AC(15)");
            sig.push("SHL(AC)", "LD(AC)");
            const e = (m.AC >> 15) & 1;
            m.AC = ((m.AC << 1) | m.E) & W16;
            m.E = e;
            break;
          }
          case 5: rtl.push("AC ← AC + 1"); sig.push("INR(AC)"); m.AC = (m.AC + 1) & W16; break;
          case 4: skip(!(m.AC & 0x8000), "AC(15) = 0"); break;
          case 3: skip(!!(m.AC & 0x8000), "AC(15) = 1"); break;
          case 2: skip(m.AC === 0, "AC = 0"); break;
          case 1: skip(m.E === 0, "E = 0"); break;
          case 0: rtl.push("S ← 0"); sig.push("CLR(S)"); m.S = 0; break;
        }
      }
    } else {
      cond = "D7IT3 (p)";
      for (let k = 11; k >= 6; k--) {
        if (!(b & (1 << k))) continue;
        cond = `p·B${k}`;
        switch (k) {
          case 11: rtl.push("AC(0-7) ← INPR", "FGI ← 0"); sig.push("LD(AC)", "CLR(FGI)"); m.AC = (m.AC & 0xff00) | (m.INPR & 0xff); m.FGI = 0; break;
          case 10: rtl.push("OUTR ← AC(0-7)", "FGO ← 0"); sig.push(bus("AC"), "LD(OUTR)", "CLR(FGO)"); m.OUTR = m.AC & 0xff; m.FGO = 0; m.printing = 1; break;
          case 9: skip(m.FGI === 1, "FGI = 1"); break;
          case 8: skip(m.FGO === 1, "FGO = 1"); break;
          case 7: rtl.push("IEN ← 1"); sig.push("SET(IEN)"); m.IEN = 1; break;
          case 6: rtl.push("IEN ← 0"); sig.push("CLR(IEN)"); m.IEN = 0; break;
        }
      }
    }
    rtl.push("SC ← 0");
    sig.push("CLR(SC)");
  } else if (T === 3) {
    if (m.I) {
      phase = "indirect";
      cond = "D7'IT3";
      rtl.push("AR ← M[AR]");
      sig.push(bus("M"), "READ", "LD(AR)");
      m.AR = m.mem[m.AR] & A12;
    } else {
      phase = "indirect";
      cond = "D7'I'T3";
      rtl.push("(nothing: direct address)");
    }
  } else {
    // memory-reference execute, T4…T6
    const d = m.D;
    cond = `D${d}T${T}`;
    const read = () => {
      rtl.push("DR ← M[AR]");
      sig.push(bus("M"), "READ", "LD(DR)");
      m.DR = m.mem[m.AR];
    };
    const end = () => {
      rtl.push("SC ← 0");
      sig.push("CLR(SC)");
      done = true;
    };
    if (T === 4) {
      if (d === 3) {
        rtl.push("M[AR] ← AC");
        sig.push(bus("AC"), "WRITE");
        write(m.AR, m.AC);
        end();
      } else if (d === 4) {
        rtl.push("PC ← AR");
        sig.push(bus("AR"), "LD(PC)");
        m.PC = m.AR;
        end();
      } else if (d === 5) {
        rtl.push("M[AR] ← PC", "AR ← AR + 1");
        sig.push(bus("PC"), "WRITE", "INR(AR)");
        write(m.AR, m.PC);
        m.AR = (m.AR + 1) & A12;
      } else read();
    } else if (T === 5) {
      if (d === 0) {
        rtl.push("AC ← AC ∧ DR");
        sig.push("AND", "LD(AC)");
        m.AC &= m.DR;
        end();
      } else if (d === 1) {
        rtl.push("AC ← AC + DR", "E ← Cout");
        sig.push("ADD", "LD(AC)");
        const s = m.AC + m.DR;
        m.AC = s & W16;
        m.E = s > W16 ? 1 : 0;
        end();
      } else if (d === 2) {
        rtl.push("AC ← DR");
        sig.push("LD(AC)");
        m.AC = m.DR;
        end();
      } else if (d === 5) {
        rtl.push("PC ← AR");
        sig.push(bus("AR"), "LD(PC)");
        m.PC = m.AR;
        end();
      } else if (d === 6) {
        rtl.push("DR ← DR + 1");
        sig.push("INR(DR)");
        m.DR = (m.DR + 1) & W16;
      }
    } else if (T === 6 && d === 6) {
      rtl.push("M[AR] ← DR");
      sig.push(bus("DR"), "WRITE");
      write(m.AR, m.DR);
      skip(m.DR === 0, "DR = 0");
      end();
    }
  }

  if (raiseR) {
    m.R = 1;
    rtl.push("R ← 1");
    sig.push("SET(R)");
  }
  m.SC = done ? 0 : T + 1;
  m.clocks++;
  if (done && phase !== "interrupt") m.instrs++;

  const changed: string[] = [];
  for (const k of ["AR", "PC", "DR", "AC", "IR", "TR", "OUTR", "INPR", "I", "E", "R", "IEN", "FGI", "FGO", "S"] as const)
    if ((before as unknown as Mano)[k] !== m[k]) changed.push(k);
  for (const a of memChanged) changed.push(`M[${h3(a)}]`);
  return { t: T, cond, phase, rtl, signals: sig, changed, done };
}

/** Immutable wrapper for UI state. */
export function step(m: Mano): { next: Mano; tick: Tick } {
  const next = cloneMano(m);
  return { next, tick: clock(next) };
}

/** Runs clocks until SC returns to 0 (one instruction or one interrupt cycle). Mutates. */
export function runInstruction(m: Mano): Tick[] {
  const ticks: Tick[] = [];
  do ticks.push(clock(m));
  while (m.S && !ticks[ticks.length - 1].done && ticks.length < 8);
  return ticks;
}

/** Runs until HLT (or `maxClocks`). Mutates; returns the number of clocks used. */
export function run(m: Mano, maxClocks = 200_000, device = true): number {
  const start = m.clocks;
  while (m.S && m.clocks - start < maxClocks) {
    clock(m);
    if (device) deviceTick(m);
  }
  return m.clocks - start;
}

/** Keyboard: a key press puts its code in INPR and raises FGI. */
export function feedInput(m: Mano, code: number) {
  m.INPR = code & 0xff;
  m.FGI = 1;
}

/** Printer: after an OUT, print OUTR and raise FGO again. Returns true if it printed. */
export function deviceTick(m: Mano): boolean {
  if (!m.printing) return false;
  m.out.push(m.OUTR);
  m.printing = 0;
  m.FGO = 1;
  return true;
}

/* ───────────── two-pass assembler ───────────── */

export type AsmKind = "mri" | "rri" | "io" | "data" | "org" | "end" | "blank";
export type AsmErr = "bad-label" | "dup-label" | "unknown-op" | "missing-operand" | "extra-operand" | "unknown-symbol" | "bad-number" | "lc-overflow";

export interface AsmLine {
  line: number; // 1-based source line
  text: string; // source text without the comment
  label: string | null;
  op: string | null;
  kind: AsmKind;
  lc: number | null; // location counter for lines that occupy a word
  code: number | null;
  /** pass-2 breakdown for MRI: [I bit, opcode, address] */
  fields?: { i: number; opcode: number; addr: number; symbol: string | null };
}

export interface Assembly {
  lines: AsmLine[];
  symbols: { name: string; addr: number; line: number }[];
  mem: number[];
  start: number | null;
  errors: { line: number; code: AsmErr; arg: string }[];
}

const HEX_RE = /^[0-9A-F]+$/;

export function assemble(src: string): Assembly {
  const errors: Assembly["errors"] = [];
  const lines: AsmLine[] = [];
  const tokens: string[][] = [];
  const raw = src.split("\n");

  // parse
  for (let i = 0; i < raw.length; i++) {
    const text = raw[i].split("/")[0].replace(/\s+$/, "");
    let body = text.trim();
    let label: string | null = null;
    const lm = /^([^\s,]+)\s*,/.exec(body);
    if (lm) {
      label = lm[1].toUpperCase();
      if (!/^[A-Z][A-Z0-9]*$/.test(label)) errors.push({ line: i + 1, code: "bad-label", arg: lm[1] });
      body = body.slice(lm[0].length).trim();
    }
    const toks = body ? body.split(/\s+/) : [];
    const op = toks[0]?.toUpperCase() ?? null;
    let kind: AsmKind = "blank";
    if (op === null) kind = "blank";
    else if (op === "ORG") kind = "org";
    else if (op === "END") kind = "end";
    else if (op === "DEC" || op === "HEX") kind = "data";
    else if (op in MRI) kind = "mri";
    else if (op in RRI) kind = "rri";
    else if (op in IOI) kind = "io";
    else {
      errors.push({ line: i + 1, code: "unknown-op", arg: toks[0] });
      kind = "data"; // still occupies a word so later labels stay put
    }
    lines.push({ line: i + 1, text, label, op, kind, lc: null, code: null });
    tokens.push(toks);
  }

  const toksOf = (l: AsmLine) => tokens[l.line - 1];
  const hex = (s: string | undefined, line: number): number | null => {
    if (!s || !HEX_RE.test(s.toUpperCase())) {
      errors.push({ line, code: s ? "bad-number" : "missing-operand", arg: s ?? "" });
      return null;
    }
    return parseInt(s, 16);
  };

  // pass 1: location counter → symbol table
  const symbols: Assembly["symbols"] = [];
  const symMap = new Map<string, number>();
  let lc = 0;
  for (const l of lines) {
    if (l.kind === "end") break;
    if (l.kind === "org") {
      lc = hex(toksOf(l)[1], l.line) ?? lc;
      continue;
    }
    if (l.label) {
      if (symMap.has(l.label)) errors.push({ line: l.line, code: "dup-label", arg: l.label });
      else {
        symMap.set(l.label, lc);
        symbols.push({ name: l.label, addr: lc, line: l.line });
      }
    }
    if (l.kind !== "blank") lc++;
  }

  // pass 2: machine code
  const mem: number[] = new Array(MEM_SIZE).fill(0);
  let start: number | null = null;
  lc = 0;
  for (const l of lines) {
    if (l.kind === "end") break;
    const toks = toksOf(l);
    if (l.kind === "org") {
      lc = toks[1] && HEX_RE.test(toks[1].toUpperCase()) ? parseInt(toks[1], 16) : lc;
      continue;
    }
    if (l.kind === "blank") continue;
    if (lc > A12) {
      errors.push({ line: l.line, code: "lc-overflow", arg: lc.toString(16) });
      break;
    }
    l.lc = lc;
    let code: number | null = null;
    if (l.kind === "data" && (l.op === "DEC" || l.op === "HEX")) {
      const a = toks[1];
      if (!a) errors.push({ line: l.line, code: "missing-operand", arg: "" });
      else if (l.op === "DEC") {
        const v = /^[+-]?\d+$/.test(a) ? parseInt(a, 10) : NaN;
        if (Number.isNaN(v) || v < -32768 || v > 65535) errors.push({ line: l.line, code: "bad-number", arg: a });
        else code = v & W16;
      } else {
        const v = HEX_RE.test(a.toUpperCase()) ? parseInt(a, 16) : NaN;
        if (Number.isNaN(v) || v > W16) errors.push({ line: l.line, code: "bad-number", arg: a });
        else code = v;
      }
      if (toks.length > 2) errors.push({ line: l.line, code: "extra-operand", arg: toks[2] });
    } else if (l.kind === "mri") {
      const a = toks[1]?.toUpperCase();
      const ind = toks[2]?.toUpperCase() === "I";
      if (toks.length > (ind ? 3 : 2)) errors.push({ line: l.line, code: "extra-operand", arg: toks[ind ? 3 : 2] });
      let addr: number | null = null;
      let symbol: string | null = null;
      if (!a) errors.push({ line: l.line, code: "missing-operand", arg: "" });
      else if (symMap.has(a)) {
        addr = symMap.get(a)!;
        symbol = a;
      } else if (HEX_RE.test(a) && parseInt(a, 16) <= A12) addr = parseInt(a, 16);
      else errors.push({ line: l.line, code: "unknown-symbol", arg: toks[1] });
      if (addr !== null) {
        const opcode = MRI[l.op!];
        code = ((ind ? 1 : 0) << 15) | (opcode << 12) | addr;
        l.fields = { i: ind ? 1 : 0, opcode, addr, symbol };
      }
    } else if (l.kind === "rri" || l.kind === "io") {
      code = (l.kind === "rri" ? RRI : IOI)[l.op!];
      if (toks.length > 1) errors.push({ line: l.line, code: "extra-operand", arg: toks[1] });
      if (start === null) start = lc;
    }
    if (l.kind === "mri" && start === null) start = lc;
    if (code !== null) {
      l.code = code;
      mem[lc] = code;
    }
    lc++;
  }
  return { lines, symbols, mem, start, errors };
}

/** Assemble and build a ready-to-run machine (PC at the first instruction unless `init` says otherwise). */
export function load(src: string, init: Init = {}): { asm: Assembly; m: Mano } {
  const asm = assemble(src);
  return { asm, m: reset(asm.mem, { PC: asm.start ?? 0, ...init }) };
}

/* ───────────── the deck's programs ───────────── */

export interface ManoPreset {
  id: string;
  name: string; // English key, translated by the UI
  blurb: string; // English key, translated by the UI
  src: string;
  init?: Init;
  /** symbol whose final value is the program's answer */
  watch: string[];
  /** final memory value of each symbol after HLT (shared programs) */
  expect?: Record<string, number>;
}

/** English keys ArchLab already translates (lib/strings) for the shared programs it had before the merge */
const KEYS: Record<string, Pick<ManoPreset, "name" | "blurb">> = {
  add: { name: "Add two numbers", blurb: "LDA, ADD, STA: C = A + B with A = 83 and B = −23." },
  sum: {
    name: "Sum 100 numbers",
    blurb: "A pointer (PTR, read with ADD PTR I) walks the array; a counter that starts at −100 ends the loop when ISZ reaches zero.",
  },
  mul: {
    name: "Multiply (shift and add)",
    blurb: "CIR moves Y's low bit into E; if it is 1, X is added to P. CIL doubles X. Eight passes for 8-bit operands.",
  },
  or: { name: "OR from AND and CMA", blurb: "The machine has no OR, so it uses De Morgan: A ∨ B = (A′ ∧ B′)′." },
  sub: {
    name: "Subroutine with BSA",
    blurb: "BSA SH4 stores the return address in SH4 and jumps to SH4 + 1; BUN SH4 I returns through it.",
  },
};

export const MANO_PRESETS: ManoPreset[] = [
  // shared with the Logic Sim submodule, which runs each one on its gate-level Basic Computer;
  // its 'ex10' only sets up registers the circuit cannot preset, which 'addi' below does directly
  ...MANO_EXAMPLES.filter((p) => p.id !== "ex10").map((p) => ({
    id: p.id, src: p.src, watch: p.watch, expect: p.expect, ...(KEYS[p.id] ?? { name: p.name, blurb: p.desc }),
  })),
  {
    id: "io",
    name: "Input by polling",
    blurb: "SKI loops until a key raises FGI, then INP reads it and OUT echoes it. Type a key while it waits.",
    watch: ["CHR"],
    src: `      ORG 100
CIF,  SKI
      BUN CIF
      INP
      OUT
      STA CHR
      HLT
CHR,  HEX 0
      END`,
  },
  {
    id: "int",
    name: "Input by interrupt",
    blurb: "ION enables interrupts. A key press stores the return address in M[0] and jumps to M[1]; the service routine reads the key and returns with BUN 0 I.",
    watch: ["CHR", "ZRO"],
    init: { PC: 0x100, FGO: 0 },
    src: `      ORG 0
ZRO,  HEX 0
      BUN SRV
      ORG 100
      ION
LOP,  LDA CHR
      SZA
      BUN DON
      BUN LOP
DON,  HLT
SRV,  STA SAC
      INP
      STA CHR
      LDA SAC
      ION
      BUN ZRO I
SAC,  HEX 0
CHR,  HEX 0
      END`,
  },
  {
    id: "addi",
    name: "Worked trace: ADD I",
    blurb: "PC = 3AF, AC = 7EC3. The word at 3AF is 932E: ADD, indirect, address 32E. Follow AR through two memory reads.",
    watch: [],
    init: { AC: 0x7ec3 },
    src: `      ORG 32E
      HEX 9AC
      ORG 3AF
      ADD 32E I
      HLT
      ORG 9AC
      HEX 8B9F
      END`,
  },
];
