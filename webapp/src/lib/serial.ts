// Asynchronous serial framing (start, data LSB first, optional parity, stop) and HDLC-style bit stuffing.
export type Parity = "none" | "even" | "odd";
export type BitKind = "start" | "data" | "parity" | "stop";
export interface FBit {
  v: 0 | 1;
  kind: BitKind;
  i?: number; // data bit number (0 = LSB)
}

export function frame(code: number, dataBits: number, parity: Parity, stopBits: number): FBit[] {
  const data: FBit[] = Array.from({ length: dataBits }, (_, i) => ({ v: ((code >> i) & 1) as 0 | 1, kind: "data", i }));
  const ones = data.filter((b) => b.v).length;
  const out: FBit[] = [{ v: 0, kind: "start" }, ...data];
  if (parity !== "none") out.push({ v: ((ones + (parity === "odd" ? 1 : 0)) % 2) as 0 | 1, kind: "parity" });
  for (let s = 0; s < stopBits; s++) out.push({ v: 1, kind: "stop" });
  return out;
}

export const frameBits = (dataBits: number, parity: Parity, stopBits: number) => 1 + dataBits + (parity === "none" ? 0 : 1) + stopBits;

/** Insert a 0 after every run of five 1s so the data can never look like the 01111110 flag. */
export function bitStuff(bits: string): { out: string; stuffed: number[] } {
  let out = "";
  const stuffed: number[] = [];
  let run = 0;
  for (const b of bits) {
    out += b;
    run = b === "1" ? run + 1 : 0;
    if (run === 5) {
      stuffed.push(out.length);
      out += "0";
      run = 0;
    }
  }
  return { out, stuffed };
}

export function unstuff(bits: string): string {
  let out = "";
  let run = 0;
  for (let k = 0; k < bits.length; k++) {
    out += bits[k];
    run = bits[k] === "1" ? run + 1 : 0;
    if (run === 5) {
      k++; // drop the stuffed 0
      run = 0;
    }
  }
  return out;
}
