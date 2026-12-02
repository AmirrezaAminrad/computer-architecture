// Read/write cache simulator with write policies and replacement choices.
// Builds on cache.ts geometry; kept separate so Locality.tsx keeps the simple read-only model.
import { geometry, splitAddress, type CacheCfg, type MissKind } from "./cache.ts";

export type Repl = "lru" | "fifo" | "lfu" | "random";
export type WritePolicy = "wt" | "wb"; // write-through | write-back
export interface Policy {
  repl: Repl;
  write: WritePolicy;
  allocate: boolean; // write-allocate (fetch the block on a write miss) vs no-write-allocate
  seed: number; // for random replacement, so stepping back and forth is reproducible
}
export interface Ref {
  addr: number;
  write: boolean;
}

export interface PLine {
  valid: boolean;
  dirty: boolean;
  tag: number;
  blockAddr: number;
  last: number; // last use (LRU)
  loaded: number; // fill time (FIFO)
  uses: number; // reference count (LFU)
}

export interface PAccess {
  addr: number;
  write: boolean;
  tag: number;
  set: number;
  offset: number;
  blockAddr: number;
  hit: boolean;
  way: number; // -1 when a write miss bypassed the cache
  kind?: MissKind;
  evicted: { blockAddr: number; dirty: boolean } | null;
  fetch: boolean; // a block was read from memory
  wordWrite: boolean; // a word was written straight to memory
  writeBack: boolean; // a dirty block was copied back to memory
}

export interface Traffic {
  fetches: number; // blocks read from memory
  wordWrites: number; // single words written to memory (write-through or bypass)
  writeBacks: number; // dirty blocks written back on eviction
}

export type PSnapshot = PLine[][];

const empty = (): PLine => ({ valid: false, dirty: false, tag: 0, blockAddr: 0, last: 0, loaded: 0, uses: 0 });

/** mulberry32: tiny deterministic PRNG. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function victim(ways: PLine[], repl: Repl, rand: () => number): number {
  if (repl === "random") return Math.floor(rand() * ways.length);
  let v = 0;
  ways.forEach((l, i) => {
    const b = ways[v];
    const better =
      repl === "lru" ? l.last < b.last : repl === "fifo" ? l.loaded < b.loaded : l.uses < b.uses || (l.uses === b.uses && l.loaded < b.loaded);
    if (better) v = i;
  });
  return v;
}

export function simulateRW(refs: Ref[], cfg: CacheCfg, pol: Policy) {
  const { sets } = geometry(cfg);
  let state: PSnapshot = Array.from({ length: sets }, () => Array.from({ length: cfg.ways }, empty));
  const snapshots: PSnapshot[] = [state];
  const accesses: PAccess[] = [];
  const traffic: Traffic[] = [{ fetches: 0, wordWrites: 0, writeBacks: 0 }]; // cumulative, traffic[k] after k accesses
  const seen = new Set<number>();
  const fa: number[] = []; // shadow fully-associative LRU, for the 3-C classification
  const rand = rng(pol.seed);

  refs.forEach((r, t) => {
    const addr = r.addr & ((1 << cfg.addrBits) - 1);
    const { offset, set, tag, blockAddr } = splitAddress(addr, cfg);
    const next: PSnapshot = state.map((s) => s.map((l) => ({ ...l })));
    const ways = next[set];
    let way = ways.findIndex((l) => l.valid && l.tag === tag);
    const hit = way >= 0;
    const allocates = hit || !r.write || pol.allocate;
    let kind: MissKind | undefined;
    let evicted: PAccess["evicted"] = null;
    let fetch = false;
    let writeBack = false;

    const faIdx = fa.indexOf(blockAddr);
    const faHit = faIdx >= 0;
    if (!hit) kind = !seen.has(blockAddr) ? "compulsory" : faHit ? "conflict" : "capacity";
    if (allocates) {
      if (faHit) fa.splice(faIdx, 1);
      fa.push(blockAddr);
      if (fa.length > cfg.lines) fa.shift();
    }

    if (!hit && allocates) {
      way = ways.findIndex((l) => !l.valid);
      if (way < 0) {
        way = victim(ways, pol.repl, rand);
        evicted = { blockAddr: ways[way].blockAddr, dirty: ways[way].dirty };
        writeBack = ways[way].dirty;
      }
      ways[way] = { valid: true, dirty: false, tag, blockAddr, last: t + 1, loaded: t + 1, uses: 0 };
      fetch = true;
    }
    if (allocates) {
      ways[way].last = t + 1;
      ways[way].uses++;
      if (r.write && pol.write === "wb") ways[way].dirty = true;
    } else way = -1;
    // write-through writes every store to memory; a bypassed store (no-write-allocate miss) goes to memory under either policy
    const wordWrite = r.write && (pol.write === "wt" || !allocates);

    seen.add(blockAddr);
    accesses.push({ addr, write: r.write, tag, set, offset, blockAddr, hit, way, kind, evicted, fetch, wordWrite, writeBack });
    const prev = traffic[traffic.length - 1];
    traffic.push({ fetches: prev.fetches + +fetch, wordWrites: prev.wordWrites + +wordWrite, writeBacks: prev.writeBacks + +writeBack });
    snapshots.push(next);
    state = next;
  });
  return { accesses, snapshots, traffic };
}
