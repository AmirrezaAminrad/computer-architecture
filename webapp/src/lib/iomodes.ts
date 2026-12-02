// Cycle-level timeline of one block transfer under the three modes of transfer.
export type Mode = "programmed" | "interrupt" | "steal" | "burst";
export type Cell = "work" | "io" | "stall"; // CPU runs its program | CPU busy with I/O | bus taken by DMA

export interface ModeParams {
  words: number; // words in the block
  period: number; // cycles between words from the device
  isr: number; // cycles per interrupt (save, move one word, return)
  setup: number; // cycles to program the DMA controller
  span: number; // cycles shown (same window for every mode)
}

export function timeline(mode: Mode, p: ModeParams) {
  const cells: Cell[] = Array(p.span).fill("work");
  const xfer: number[] = []; // cycle at which each word reaches memory
  const mark = (from: number, n: number, c: Cell) => {
    for (let k = from; k < from + n && k < p.span; k++) cells[k] = c;
  };
  const ready = (i: number) => (i + 1) * p.period;
  let t = 0;

  if (mode === "programmed") {
    // the CPU polls the status flag, then moves the word itself (2 cycles: read device, store)
    for (let i = 0; i < p.words; i++) {
      t = ready(i) + 2;
      xfer.push(t - 1);
    }
    mark(0, t, "io");
  } else if (mode === "interrupt") {
    for (let i = 0; i < p.words; i++) {
      const s = Math.max(ready(i), t);
      mark(s, p.isr, "io");
      t = s + p.isr;
      xfer.push(t - 1);
    }
  } else {
    mark(0, p.setup, "io");
    t = p.setup;
    if (mode === "steal") {
      for (let i = 0; i < p.words; i++) {
        const s = Math.max(ready(i), t);
        mark(s, 1, "stall");
        xfer.push(s);
        t = s + 1;
      }
    } else {
      // burst: the device buffers the block, then the DMA holds the bus for every word back to back
      const s = Math.max(ready(p.words - 1), t);
      mark(s, p.words, "stall");
      for (let i = 0; i < p.words; i++) xfer.push(s + i);
      t = s + p.words;
    }
    mark(t, p.isr, "io"); // one interrupt when the word count reaches zero
    t += p.isr;
  }
  const work = cells.filter((c) => c === "work").length;
  return { cells, xfer, done: t, utilization: work / p.span };
}
