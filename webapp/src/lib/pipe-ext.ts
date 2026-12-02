/* Helpers for the extra pipelining sections: speedup, Amdahl, FP-add pipeline, branch predictors, delay slots, interleaved memory. */

/** Ideal k-segment pipeline: n tasks take k + n − 1 cycles instead of n·k. */
export const pipeSpeedup = (k: number, n: number) => (n * k) / (k + n - 1);

/** Amdahl: a fraction f of the work is sped up by s. */
export const amdahl = (f: number, s: number) => 1 / (1 - f + f / s);

/* ── floating-point add, four segments, decimal mantissas as in the textbook example ── */

export interface Fp {
  m: number; // mantissa, 0.1 ≤ |m| < 1 when normalized
  e: number; // power of ten
}
const tidy = (x: number) => Number(x.toPrecision(12));
export const fpText = (x: Fp) => `${tidy(x.m)} × 10^${x.e}`;

export interface FpSteps {
  diff: number; // segment 1: exponent difference
  big: Fp; // operand with the larger exponent
  aligned: Fp; // segment 2: the other operand shifted right
  sum: Fp; // segment 3: mantissas added
  norm: Fp; // segment 4: normalized result
}

export function fpAdd(x: Fp, y: Fp): FpSteps {
  const [big, small] = x.e >= y.e ? [x, y] : [y, x];
  const diff = big.e - small.e;
  const aligned = { m: tidy(small.m / 10 ** diff), e: big.e };
  const sum = { m: tidy(big.m + aligned.m), e: big.e };
  let { m, e } = sum;
  if (m !== 0) {
    while (Math.abs(m) >= 1) { m = tidy(m / 10); e++; }
    while (Math.abs(m) < 0.1) { m = tidy(m * 10); e--; }
  }
  return { diff, big, aligned, sum, norm: { m, e } };
}

/* ── branch predictors on an outcome trace ── */

export type Predictor = "2bit" | "1bit" | "nt";
export interface PredStep {
  state: number; // before the branch (2-bit: 0…3, 1-bit: 0/1)
  pred: boolean;
  actual: boolean;
  hit: boolean;
}

export function predict(trace: boolean[], kind: Predictor, start = 0): PredStep[] {
  let s = start;
  return trace.map((actual) => {
    const pred = kind === "nt" ? false : kind === "1bit" ? s === 1 : s >= 2;
    const step = { state: s, pred, actual, hit: pred === actual };
    if (kind === "1bit") s = actual ? 1 : 0;
    else if (kind === "2bit") s = actual ? Math.min(3, s + 1) : Math.max(0, s - 1);
    return step;
  });
}

/* ── delayed branch and delayed load on a 3-segment (I, A, E) pipeline ── */

export interface PInstr {
  text: string;
  reads: string[];
  writes: string[];
  branch?: boolean;
  load?: boolean;
}
export const NOP: PInstr = { text: "No-operation", reads: [], writes: [] };

const meets = (a: string[], b: string[]) => a.some((x) => b.includes(x));

/** Fill the branch's delay slots with earlier independent instructions; leftover slots get NOPs. */
export function fillDelaySlots(prog: PInstr[], slots: number): { withNops: PInstr[]; filled: PInstr[]; moved: number } {
  const b = prog.findIndex((p) => p.branch);
  if (b < 0) return { withNops: prog, filled: prog, moved: 0 };
  const withNops = [...prog.slice(0, b + 1), ...Array(slots).fill(NOP), ...prog.slice(b + 1)];
  const keep = prog.slice(0, b);
  const moved: PInstr[] = [];
  for (let i = b - 1; i >= 0 && moved.length < slots; i--) {
    const c = keep[i];
    const later = keep.slice(i + 1).filter((x) => !moved.includes(x));
    const safe =
      !meets(c.writes, prog[b].reads) &&
      later.every((x) => !meets(c.writes, x.reads) && !meets(x.writes, c.reads) && !meets(c.writes, x.writes));
    if (safe) moved.unshift(c);
  }
  const filled = [...keep.filter((x) => !moved.includes(x)), prog[b], ...moved, ...Array(slots - moved.length).fill(NOP), ...prog.slice(b + 1)];
  return { withNops, filled, moved: moved.length };
}

/** Insert a NOP after any load whose result the very next instruction needs. */
export function delayLoads(prog: PInstr[]): PInstr[] {
  const out: PInstr[] = [];
  prog.forEach((p, i) => {
    out.push(p);
    if (p.load && prog[i + 1] && meets(p.writes, prog[i + 1].reads)) out.push(NOP);
  });
  return out;
}

/* ── interleaved memory ── */

export interface Access {
  addr: number;
  module: number;
  start: number; // cycle the request is issued
  end: number; // cycle the word is ready
}

/** One request per cycle at most; a module is busy for `cycle` clocks per access. Low-order interleaving: module = addr mod m. */
export function interleave(addrs: number[], m: number, cycle: number): Access[] {
  const free = Array(m).fill(0);
  let t = 0;
  return addrs.map((addr) => {
    const module = addr % m;
    const start = Math.max(t, free[module]);
    free[module] = start + cycle;
    t = start + 1;
    return { addr, module, start, end: start + cycle };
  });
}
