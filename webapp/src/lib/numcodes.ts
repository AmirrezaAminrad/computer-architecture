/** Number representations, codes, IEEE-754 and the shift-based arithmetic algorithms used by Logic 01. Pure, React-free. */

const mask = (n: number) => 2 ** n - 1;

/* ── Signed representations of an n-bit pattern ─────────── */

export function interpret(bits: number, n: number) {
  const msb = Math.floor(bits / 2 ** (n - 1)) & 1;
  const low = bits % 2 ** (n - 1);
  return {
    unsigned: bits,
    signMag: msb ? -low : low,
    ones: msb ? -(mask(n) - bits) : bits,
    twos: msb ? bits - 2 ** n : bits,
  };
}

/* ── (r−1)'s and r's complement subtraction in base r ───── */

export const DIGITS = "0123456789ABCDEF";
export const toDigits = (v: number, r: number, n: number) => Array.from({ length: n }, (_, i) => Math.floor(v / r ** (n - 1 - i)) % r);
export const fmtDigits = (d: number[]) => d.map((x) => DIGITS[x]).join("");

/** (r−1)'s complement of v as an n-digit base-r number: subtract each digit from r−1. */
export const diminishedComp = (v: number, r: number, n: number) => r ** n - 1 - v;
/** r's complement: (r−1)'s complement + 1 (0 maps to 0). */
export const radixComp = (v: number, r: number, n: number) => (r ** n - v) % r ** n;

export interface ComplementSub {
  comp: number; // complement of N
  sum: number; // M + comp, may carry out of n digits
  carry: boolean;
  /** final magnitude and sign */
  result: number;
}

/** M − N using r's complement: add, drop end carry if any; no carry → negative, take r's complement of the sum. */
export function subRadix(m: number, nn: number, r: number, n: number): ComplementSub {
  const comp = radixComp(nn, r, n);
  const sum = m + r ** n - nn; // N = 0 complements to rⁿ, whose carry out is dropped
  const carry = sum >= r ** n;
  const low = sum % r ** n;
  return { comp, sum, carry, result: carry ? low : -radixComp(low, r, n) };
}

/** M − N using (r−1)'s complement: add; an end carry is added back (end-around carry); no carry → negative, take (r−1)'s complement. */
export function subDiminished(m: number, nn: number, r: number, n: number): ComplementSub {
  const comp = diminishedComp(nn, r, n);
  const sum = m + comp;
  const carry = sum >= r ** n;
  const low = sum % r ** n;
  return { comp, sum, carry, result: carry ? low + 1 : -diminishedComp(low, r, n) };
}

/* ── Status flags of an n-bit add / subtract ────────────── */

export function addFlags(a: number, b: number, n: number, sub = false) {
  const m = mask(n);
  const bb = sub ? (~b & m) : b;
  const raw = a + bb + (sub ? 1 : 0);
  const res = raw & m;
  const sign = (x: number) => (x >> (n - 1)) & 1;
  return {
    res,
    N: sign(res),
    Z: res === 0 ? 1 : 0,
    C: raw > m ? 1 : 0, // for subtraction C = 1 means no borrow
    V: sign(a) === sign(bb) && sign(res) !== sign(a) ? 1 : 0,
  };
}

/* ── Decimal and Gray codes, parity ─────────────────────── */

export const BCD_8421 = (d: number) => d;
export const XS3 = (d: number) => d + 3;
/** 2421 (Aiken): self-complementing — digits 0–4 keep the 2 weight off, 5–9 use it. */
export const BCD_2421 = (d: number) => (d < 5 ? d : d + 6);
export const toGray = (b: number) => b ^ (b >> 1);
export function fromGray(g: number) {
  let b = 0;
  for (; g; g >>= 1) b ^= g;
  return b;
}
export const popcount = (x: number) => x.toString(2).split("1").length - 1;
/** Parity bit to append: even parity makes the total count of 1s even. */
export const parityBit = (x: number, odd: boolean) => (popcount(x) & 1) ^ (odd ? 1 : 0);

/* ── Hamming(7,4): positions 1…7, parity at 1, 2, 4 ─────── */

const DATA_POS = [3, 5, 6, 7]; // d1..d4

/** Returns the 7-bit codeword as an array indexed by position 1…7 (index 0 unused). */
export function hammingEncode(data: number): number[] {
  const w = Array(8).fill(0);
  DATA_POS.forEach((p, i) => (w[p] = (data >> (3 - i)) & 1));
  for (const p of [1, 2, 4]) w[p] = [3, 5, 6, 7].filter((q) => q & p).reduce((s, q) => s ^ w[q], 0);
  return w;
}
/** Syndrome = position of the single flipped bit (0 = no error). */
export function hammingSyndrome(w: number[]): number {
  let s = 0;
  for (const p of [1, 2, 4]) if ([1, 2, 3, 4, 5, 6, 7].filter((q) => q & p).reduce((x, q) => x ^ w[q], 0)) s |= p;
  return s;
}
export const hammingData = (w: number[]) => DATA_POS.reduce((v, p) => (v << 1) | w[p], 0);

/* ── IEEE-754 for any (exponent, fraction) width ────────── */

export interface FloatFmt {
  e: number;
  f: number;
}
export const HALF: FloatFmt = { e: 5, f: 10 };
export const SINGLE: FloatFmt = { e: 8, f: 23 };

export type FloatKind = "zero" | "subnormal" | "normal" | "inf" | "nan";

export function decodeFloat(bits: number, { e, f }: FloatFmt) {
  const bias = 2 ** (e - 1) - 1;
  const sign = Math.floor(bits / 2 ** (e + f)) & 1;
  const exp = Math.floor(bits / 2 ** f) % 2 ** e;
  const frac = bits % 2 ** f;
  const maxE = 2 ** e - 1;
  const kind: FloatKind = exp === maxE ? (frac ? "nan" : "inf") : exp === 0 ? (frac ? "subnormal" : "zero") : "normal";
  const s = sign ? -1 : 1;
  let value: number;
  if (kind === "nan") value = NaN;
  else if (kind === "inf") value = s * Infinity;
  else if (exp === 0) value = s * frac * 2 ** (1 - bias - f); // ±0 and subnormals: 0.frac × 2^(1−bias)
  else value = s * (2 ** f + frac) * 2 ** (exp - bias - f);
  return { sign, exp, frac, bias, kind, value, unbiased: exp === 0 ? 1 - bias : exp - bias };
}

/** Round x to the nearest representable value; ties go to even. Returns the bit pattern. */
export function encodeFloat(x: number, { e, f }: FloatFmt): number {
  const bias = 2 ** (e - 1) - 1;
  const maxE = 2 ** e - 1;
  const pack = (s: number, ex: number, fr: number) => s * 2 ** (e + f) + ex * 2 ** f + fr;
  if (Number.isNaN(x)) return pack(0, maxE, 2 ** (f - 1));
  const s = x < 0 || Object.is(x, -0) ? 1 : 0;
  const a = Math.abs(x);
  if (a === Infinity) return pack(s, maxE, 0);
  if (a === 0) return pack(s, 0, 0);
  const rne = (v: number) => {
    const r = Math.floor(v);
    const d = v - r;
    return d > 0.5 || (d === 0.5 && r % 2 === 1) ? r + 1 : r;
  };
  let E = Math.floor(Math.log2(a));
  if (2 ** E > a) E--; // log2 can be off by one ulp
  if (2 ** (E + 1) <= a) E++;
  if (E < 1 - bias) {
    const m = rne(a / 2 ** (1 - bias - f)); // subnormal: fixed scale
    return m >= 2 ** f ? pack(s, 1, m - 2 ** f) : pack(s, 0, m);
  }
  let m = rne(a / 2 ** (E - f));
  if (m === 2 ** (f + 1)) {
    m = 2 ** f;
    E++;
  }
  if (E + bias >= maxE) return pack(s, maxE, 0);
  return pack(s, E + bias, m - 2 ** f);
}

/* ── Shift-and-add multiplication (unsigned) ────────────── */

export interface MulStep {
  q0: number;
  added: boolean;
  c: number;
  a: number;
  q: number;
}

/** n-bit unsigned: if Q₀ = 1 then C‖A ← A + B; then shift C‖A‖Q right. Product ends in A‖Q. */
export function shiftAddMultiply(b: number, q: number, n: number) {
  let A = 0;
  let Q = q;
  const steps: MulStep[] = [];
  for (let i = 0; i < n; i++) {
    const q0 = Q & 1;
    let C = 0;
    if (q0) {
      A += b;
      C = A >> n;
      A &= mask(n);
    }
    Q = (Q >> 1) | ((A & 1) << (n - 1));
    A = (A >> 1) | (C << (n - 1));
    steps.push({ q0, added: !!q0, c: C, a: A, q: Q });
  }
  return { steps, product: A * 2 ** n + Q };
}

/* ── Restoring / non-restoring division (unsigned) ──────── */

export interface DivStep {
  /** A after the shift-left of A‖Q */
  shifted: number;
  /** "sub" (A ← A − M) or "add" (A ← A + M) */
  op: "sub" | "add";
  /** A right after the add/subtract (signed, n+1 bits) */
  after: number;
  restored: boolean;
  a: number;
  q: number;
}

const signedN = (v: number, n: number) => {
  const w = v & mask(n + 1);
  return w >= 2 ** n ? w - 2 ** (n + 1) : w;
};

/** A is n+1 bits wide (signed), Q and M n bits. Restoring: shift, A ← A − M, if A < 0 put M back and Q₀ = 0 else Q₀ = 1. */
export function restoringDivide(dividend: number, divisor: number, n: number) {
  let A = 0;
  let Q = dividend;
  const steps: DivStep[] = [];
  for (let i = 0; i < n; i++) {
    A = signedN(A * 2 + (Q >> (n - 1)), n);
    Q = (Q << 1) & mask(n);
    const shifted = A;
    A = signedN(A - divisor, n);
    const after = A;
    const neg = A < 0;
    if (neg) A = signedN(A + divisor, n);
    else Q |= 1;
    steps.push({ shifted, op: "sub", after, restored: neg, a: A, q: Q });
  }
  return { steps, quotient: Q, remainder: A };
}

/** Non-restoring: if A ≥ 0 shift and subtract, else shift and add; Q₀ = 1 when the new A ≥ 0. A final A < 0 gets one correcting A + M. */
export function nonRestoringDivide(dividend: number, divisor: number, n: number) {
  let A = 0;
  let Q = dividend;
  const steps: DivStep[] = [];
  for (let i = 0; i < n; i++) {
    const op: DivStep["op"] = A < 0 ? "add" : "sub";
    A = signedN(A * 2 + (Q >> (n - 1)), n);
    Q = (Q << 1) & mask(n);
    const shifted = A;
    A = signedN(op === "sub" ? A - divisor : A + divisor, n);
    if (A >= 0) Q |= 1;
    steps.push({ shifted, op, after: A, restored: false, a: A, q: Q });
  }
  const corrected = A < 0;
  if (corrected) A = signedN(A + divisor, n);
  return { steps, quotient: Q, remainder: A, corrected };
}

/* ── Adder variants ─────────────────────────────────────── */

/** Carry-lookahead: Gᵢ = AᵢBᵢ, Pᵢ = Aᵢ⊕Bᵢ, Cᵢ₊₁ = Gᵢ + PᵢCᵢ expanded so every carry is two gate levels from the inputs. */
export function lookahead(a: number, b: number, c0: number, n: number) {
  const G: number[] = [];
  const P: number[] = [];
  const C = [c0];
  for (let i = 0; i < n; i++) {
    G.push((a >> i) & (b >> i) & 1);
    P.push(((a >> i) ^ (b >> i)) & 1);
    C.push(G[i] | (P[i] & C[i]));
  }
  const S = P.map((p, i) => p ^ C[i]);
  return { G, P, C, S, sum: S.reduce((v, s, i) => v | (s << i), 0) | (C[n] << n) };
}

/** One BCD digit: binary sum, and +6 when it exceeds 9 (or carried out of 4 bits). */
export function bcdDigitAdd(a: number, b: number, cin: number) {
  const z = a + b + cin;
  const k = z > 15 ? 1 : 0;
  const fix = k || z > 9 ? 1 : 0; // Cout = K + Z8Z4 + Z8Z2
  return { z, k, fix, digit: fix ? (z + 6) & 15 : z, cout: fix };
}
