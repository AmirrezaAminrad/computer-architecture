// Page replacement on a reference string. Frames are fixed slots: a page stays in its slot until it is replaced.
export type PageAlgo = "fifo" | "lru" | "opt" | "lfu";

export interface PageStep {
  page: number;
  hit: boolean;
  slot: number; // frame that holds the page after this reference
  victim: number | null; // page that was replaced
  frames: (number | null)[];
}

export function runPaging(refs: number[], nFrames: number, algo: PageAlgo): { steps: PageStep[]; faults: number } {
  const frames: (number | null)[] = Array(nFrames).fill(null);
  const loaded = Array(nFrames).fill(0);
  const last = Array(nFrames).fill(0);
  const uses = Array(nFrames).fill(0);
  const steps: PageStep[] = [];
  let faults = 0;

  refs.forEach((page, t) => {
    let slot = frames.indexOf(page);
    const hit = slot >= 0;
    let victim: number | null = null;
    if (!hit) {
      faults++;
      slot = frames.indexOf(null);
      if (slot < 0) {
        const score = (i: number): number => {
          if (algo === "fifo") return loaded[i];
          if (algo === "lru") return last[i];
          if (algo === "lfu") return uses[i] * 1e6 + loaded[i]; // ties → oldest fill
          const nextUse = refs.indexOf(frames[i]!, t + 1);
          return -(nextUse < 0 ? Infinity : nextUse); // OPT: farthest next use is the smallest score
        };
        slot = 0;
        for (let i = 1; i < nFrames; i++) if (score(i) < score(slot)) slot = i;
        victim = frames[slot];
      }
      frames[slot] = page;
      loaded[slot] = t + 1;
      uses[slot] = 0;
    }
    last[slot] = t + 1;
    uses[slot]++;
    steps.push({ page, hit, slot, victim, frames: [...frames] });
  });
  return { steps, faults };
}

export function parseRefs(text: string): number[] {
  return text
    .split(/[\s,;]+/)
    .filter((x) => /^\d{1,2}$/.test(x))
    .map(Number)
    .slice(0, 40);
}
