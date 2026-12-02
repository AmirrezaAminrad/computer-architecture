// Memory interleaving: which bank an address lands in, and how a stream of accesses overlaps.
// Bank-select bits start at `shift`: 0 = low-order interleaving, addrBits − log2(banks) = high-order.
export const bankOf = (addr: number, banks: number, shift: number) => (addr >> shift) & (banks - 1);
export const wordInBank = (addr: number, banks: number, shift: number) => {
  const k = Math.log2(banks);
  return ((addr >> (shift + k)) << shift) | (addr & ((1 << shift) - 1));
};

export interface Issue {
  addr: number;
  bank: number;
  start: number; // cycle the bank starts this access
  waited: number; // cycles lost because the bank was still busy
}

/** One new request per cycle, in order; a bank stays busy for `busy` cycles after it starts. */
export function schedule(addrs: number[], banks: number, shift: number, busy: number) {
  const free = Array(banks).fill(0);
  const out: Issue[] = [];
  let t = 0;
  for (const addr of addrs) {
    const bank = bankOf(addr, banks, shift);
    const start = Math.max(t, free[bank]);
    out.push({ addr, bank, start, waited: start - t });
    free[bank] = start + busy;
    t = start + 1;
  }
  const total = out.length ? Math.max(...out.map((o) => o.start)) + busy : 0;
  return { issues: out, total, conflicts: out.filter((o) => o.waited > 0).length };
}
