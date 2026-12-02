/** Digital 02 helpers: encoders, sequence detectors, state reduction, hazard timing and asynchronous races. Pure, React-free. */
import { quineMcCluskey, type QmTerm } from "./qm.ts";

/* ── Priority encoder ───────────────────────────────────── */

/** Highest-numbered active input wins. V = 0 when no input is active. */
export function priorityEncode(ins: number[]) {
  for (let i = ins.length - 1; i >= 0; i--) if (ins[i]) return { code: i, valid: 1 };
  return { code: 0, valid: 0 };
}

/* ── Sequence detector (Mealy / Moore) ──────────────────── */

export interface Machine {
  kind: "mealy" | "moore";
  /** state k = "the last k input bits match the first k pattern bits" */
  names: string[];
  next: number[][]; // next[state][x]
  /** Mealy: out[state][x]; Moore: out[state][0] = out[state][1] */
  out: number[][];
}

export function sequenceDetector(pattern: string, overlap: boolean, kind: Machine["kind"]): Machine {
  const L = pattern.length;
  // longest l ≤ max such that s ends with the first l pattern bits
  const longest = (s: string, max: number) => {
    for (let l = Math.min(max, s.length); l > 0; l--) if (s.endsWith(pattern.slice(0, l))) return l;
    return 0;
  };
  const states = kind === "moore" ? L + 1 : L;
  const next: number[][] = [];
  const out: number[][] = [];
  for (let k = 0; k < states; k++) {
    next.push([]);
    out.push([]);
    for (const x of [0, 1]) {
      const s = (k === L && !overlap ? "" : pattern.slice(0, k)) + x;
      if (kind === "moore") {
        next[k][x] = longest(s, L);
        out[k][x] = k === L ? 1 : 0;
      } else {
        const hit = longest(s, L) === L;
        out[k][x] = hit ? 1 : 0;
        next[k][x] = hit ? (overlap ? longest(s, L - 1) : 0) : longest(s, L);
      }
    }
  }
  const names = Array.from({ length: states }, (_, k) => "S" + k);
  return { kind, names, next, out };
}

/** Runs a machine over an input stream. Moore output is the state's output after each clock; Mealy output is seen during the bit. */
export function runMachine(m: Machine, xs: number[]) {
  let s = 0;
  return xs.map((x) => {
    const o = m.kind === "mealy" ? m.out[s][x] : 0;
    s = m.next[s][x];
    return { state: s, out: m.kind === "mealy" ? o : m.out[s][0] };
  });
}

/* ── State reduction ────────────────────────────────────── */

export interface StateTable {
  names: string[];
  next: number[][]; // next[s][x]
  out: number[][]; // out[s][x]
}

export type PairKey = `${number},${number}`;
const key = (a: number, b: number): PairKey => (a < b ? `${a},${b}` : `${b},${a}`);

export interface ImplicationCell {
  i: number;
  j: number;
  /** implied pairs to check (distinct next states per input) */
  implied: [number, number][];
  /** pass in which the cell was crossed out: 0 = outputs differ, k = k-th pass, null = equivalent */
  crossed: number | null;
}

export function implicationTable(t: StateTable) {
  const n = t.names.length;
  const cells = new Map<PairKey, ImplicationCell>();
  for (let j = 1; j < n; j++)
    for (let i = 0; i < j; i++) {
      const differs = t.out[i].some((o, x) => o !== t.out[j][x]);
      const implied: [number, number][] = [];
      t.next[i].forEach((a, x) => {
        const b = t.next[j][x];
        if (a !== b && key(a, b) !== key(i, j) && !implied.some(([p, q]) => key(p, q) === key(a, b))) implied.push(a < b ? [a, b] : [b, a]);
      });
      cells.set(key(i, j), { i, j, implied, crossed: differs ? 0 : null });
    }
  let pass = 0;
  for (let changed = true; changed; ) {
    changed = false;
    pass++;
    const crossedBefore = new Set([...cells].filter(([, c]) => c.crossed !== null).map(([k]) => k));
    for (const c of cells.values())
      if (c.crossed === null && c.implied.some(([a, b]) => crossedBefore.has(key(a, b)))) {
        c.crossed = pass;
        changed = true;
      }
  }
  return { cells, passes: pass - 1, classes: classesFrom(n, (a, b) => cells.get(key(a, b))!.crossed === null) };
}

function classesFrom(n: number, same: (a: number, b: number) => boolean): number[][] {
  const cls: number[][] = [];
  for (let s = 0; s < n; s++) {
    const c = cls.find((g) => same(g[0], s));
    c ? c.push(s) : cls.push([s]);
  }
  return cls;
}

/** Partition refinement: P₀ groups by outputs; each pass splits a block whose members' next states fall in different blocks. */
export function partitionSteps(t: StateTable): number[][][] {
  const n = t.names.length;
  const sig0 = (s: number) => t.out[s].join("");
  let blockOf = groupBy(n, sig0);
  const steps = [toBlocks(blockOf)];
  for (;;) {
    const prev = blockOf;
    blockOf = groupBy(n, (s) => prev[s] + "|" + t.next[s].map((x) => prev[x]).join(","));
    const blocks = toBlocks(blockOf);
    if (blocks.length === steps[steps.length - 1].length) return steps;
    steps.push(blocks);
  }
}
function groupBy(n: number, sig: (s: number) => string) {
  const ids = new Map<string, number>();
  return Array.from({ length: n }, (_, s) => {
    const k = sig(s);
    if (!ids.has(k)) ids.set(k, ids.size);
    return ids.get(k)!;
  });
}
const toBlocks = (blockOf: number[]) => {
  const m = new Map<number, number[]>();
  blockOf.forEach((b, s) => m.set(b, [...(m.get(b) ?? []), s]));
  return [...m.values()];
};

/* ── Static-1 hazards in a two-level AND-OR circuit ─────── */

/** Adjacent 1-cells that no single product term of the cover holds: the output can glitch when moving between them. */
export function hazardPairs(n: number, ones: number[], cover: QmTerm[]): [number, number][] {
  const set = new Set(ones);
  const out: [number, number][] = [];
  for (const a of ones)
    for (let b = 0; b < n; b++) {
      const m = a ^ (1 << b);
      if (m > a && set.has(m) && !cover.some((t) => t.ms.includes(a) && t.ms.includes(m))) out.push([a, m]);
    }
  return out;
}

/** Minimal cover plus, for each hazard pair, a prime implicant holding both cells (the consensus term). */
export function hazardFree(n: number, ones: number[]) {
  const qm = quineMcCluskey(n, new Set(ones));
  const pairs = hazardPairs(n, ones, qm.cover);
  const extra: QmTerm[] = [];
  for (const [a, b] of pairs)
    if (!extra.some((t) => t.ms.includes(a) && t.ms.includes(b))) extra.push(qm.primes.find((p) => p.ms.includes(a) && p.ms.includes(b))!);
  return { cover: qm.cover, pairs, extra };
}

/**
 * Unit-time simulation of the AND-OR circuit for `terms` (bit strings, A first).
 * Variable `v` flips at t = t0 while the others hold the bits of `from`. Complemented
 * literals pass through an inverter (delay dNot); AND and OR gates take dAnd / dOr.
 */
export function simulateSop(n: number, terms: string[], from: number, v: number, t0: number, T: number, d: { not: number; and: number; or: number }) {
  const bit = (m: number, i: number) => (m >> (n - 1 - i)) & 1;
  const to = from ^ (1 << (n - 1 - v));
  const input = (i: number, t: number) => (i === v && t >= t0 ? bit(to, i) : bit(from, i));
  const at = <T,>(arr: T[], t: number, d0: T) => (t < 0 ? d0 : arr[t]);
  const inv: number[][] = [];
  for (let i = 0; i < n; i++) inv.push(Array.from({ length: T }, (_, t) => 1 - input(i, Math.max(0, t - d.not))));
  const and = terms.map((bits) =>
    Array.from({ length: T }, (_, t) =>
      [...bits].every((c, i) => c === "-" || (c === "1" ? input(i, Math.max(0, t - d.and)) : at(inv[i], t - d.and, inv[i][0])) === 1) ? 1 : 0,
    ),
  );
  const f = Array.from({ length: T }, (_, t) => (and.some((a) => at(a, t - d.or, a[0]) === 1) ? 1 : 0));
  return { input: Array.from({ length: T }, (_, t) => input(v, t)), inv: inv[v], and, f };
}

/* ── Asynchronous races ─────────────────────────────────── */

/** Flow table: next[y][x] gives the excitation Y for state y (2 bits y1y2) under input x. */
export type FlowTable = number[][];

/** Follows the circuit from state y under input x until stable. order picks which of two changing bits moves first. */
export function settle(table: FlowTable, y: number, x: number, order: "y1" | "y2"): number[] {
  const path = [y];
  for (let guard = 0; guard < 8; guard++) {
    const Y = table[y][x];
    if (Y === y) return path;
    const diff = Y ^ y;
    y = diff === 3 ? y ^ (order === "y1" ? 2 : 1) : Y;
    path.push(y);
  }
  path.push(-1); // oscillates
  return path;
}

export function raceKind(table: FlowTable, y: number, x: number) {
  const Y = table[y][x];
  if ((Y ^ y) !== 3) return { race: false, critical: false, a: settle(table, y, x, "y1"), b: settle(table, y, x, "y1") };
  const a = settle(table, y, x, "y1");
  const b = settle(table, y, x, "y2");
  return { race: true, critical: a[a.length - 1] !== b[b.length - 1], a, b };
}

/* ── Minimization with don't-cares (small n) ────────────── */

/** Minimal SOP covering `ones`, free to use `dcs`. Brute force over prime subsets — fine for ≤ 4 variables. */
export function minimizeDc(n: number, ones: number[], dcs: number[]): QmTerm[] {
  if (!ones.length) return [];
  const { primes } = quineMcCluskey(n, new Set([...ones, ...dcs]));
  const lits = (t: QmTerm) => [...t.bits].filter((c) => c !== "-").length;
  let best: QmTerm[] | null = null;
  for (let mask = 1; mask < 1 << primes.length; mask++) {
    const pick = primes.filter((_, i) => (mask >> i) & 1);
    if (!ones.every((m) => pick.some((p) => p.ms.includes(m)))) continue;
    const cost = (ts: QmTerm[]) => ts.length * 100 + ts.reduce((s, t) => s + lits(t), 0);
    if (!best || cost(pick) < cost(best)) best = pick;
  }
  return best!;
}
