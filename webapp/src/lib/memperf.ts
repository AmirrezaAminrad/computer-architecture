// Memory-system performance formulas. Times are in any one unit (ns or cycles); h and w are fractions 0…1.

/** Cache and memory are probed at the same time: a miss costs only the memory time. */
export const avgSimultaneous = (h: number, tc: number, tm: number) => h * tc + (1 - h) * tm;
/** Cache is checked first, memory only after a miss: a miss costs both. */
export const avgHierarchical = (h: number, tc: number, tm: number) => tc + (1 - h) * tm;

/** Several levels; h[i] is the local hit ratio of level i (the last level always hits). */
export function avgLevels(levels: { t: number; h: number }[], hierarchical: boolean): number {
  let reach = 1; // fraction of accesses that get this far
  let total = 0;
  levels.forEach((l, i) => {
    const h = i === levels.length - 1 ? 1 : l.h;
    total += hierarchical ? reach * l.t : reach * h * l.t;
    reach *= 1 - h;
  });
  return total;
}

/**
 * Average access time with writes. tc = cache time, tm = one memory word, tb = one block transfer,
 * w = fraction of accesses that are writes, d = chance an evicted block is dirty (write-back).
 * Reads are hierarchical; a write-through store goes to cache and memory together, so it costs tm.
 */
export function avgWithWrites(p: { h: number; tc: number; tm: number; tb: number; w: number; d: number }, policy: "wt-alloc" | "wt-noalloc" | "wb") {
  const { h, tc, tm, tb, w, d } = p;
  if (policy === "wt-alloc") return tc + (1 - h) * tb + w * (tm - tc);
  if (policy === "wt-noalloc") return tc + (1 - w) * (1 - h) * tb + w * (tm - tc);
  return tc + (1 - h) * tb + d * (1 - h) * tb;
}

/** CPI with memory stalls: base + Σ (misses per instruction at level k × penalty of the next level, in cycles). */
export const cpiWithStalls = (base: number, stalls: { missPerInstr: number; penalty: number }[]) =>
  base + stalls.reduce((s, x) => s + x.missPerInstr * x.penalty, 0);

/** Disk: average seek + half a rotation + time to read the bytes off the track, plus controller overhead. All in ms. */
export function diskAccess(p: { seekMs: number; rpm: number; bytes: number; trackBytes: number; overheadMs: number }) {
  const revMs = 60000 / p.rpm;
  const rotation = revMs / 2;
  const transfer = (p.bytes / p.trackBytes) * revMs;
  return { revMs, seek: p.seekMs, rotation, transfer, overhead: p.overheadMs, total: p.seekMs + rotation + transfer + p.overheadMs };
}
