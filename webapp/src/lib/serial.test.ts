import assert from "node:assert/strict";
import { test } from "node:test";
import { bitStuff, frame, frameBits, unstuff } from "./serial.ts";

const str = (code: number, n: number, p: "none" | "even" | "odd", s: number) => frame(code, n, p, s).map((b) => b.v).join("");

test("'A' = 0x41 sent LSB first between start and stop", () => {
  assert.equal(str(0x41, 8, "none", 1), "0" + "10000010" + "1");
  assert.equal(str(0x41, 7, "even", 1), "0" + "1000001" + "0" + "1"); // two 1s → even parity bit 0
  assert.equal(str(0x41, 7, "odd", 2), "0" + "1000001" + "1" + "11");
});

test("frame length and character rate", () => {
  assert.equal(frameBits(8, "none", 1), 10);
  assert.equal(frameBits(7, "even", 2), 11);
  assert.equal(9600 / frameBits(8, "none", 1), 960); // characters per second at 9600 baud
});

test("parity makes the count of 1s even or odd", () => {
  for (let c = 0; c < 128; c++) {
    const ones = (s: string) => [...s.slice(1, 9)].filter((b) => b === "1").length; // 7 data + parity
    assert.equal(ones(str(c, 7, "even", 1)) % 2, 0);
    assert.equal(ones(str(c, 7, "odd", 1)) % 2, 1);
  }
});

test("bit stuffing inserts a 0 after five 1s and round-trips", () => {
  assert.deepEqual(bitStuff("0111111"), { out: "01111101", stuffed: [6] });
  assert.equal(bitStuff("11111111").out, "111110111");
  assert.equal(bitStuff("1111101111110").out, "11111001111101" + "0");
  for (const s of ["", "0", "11111", "0111111001111111111", "101010"]) {
    assert.equal(unstuff(bitStuff(s).out), s);
    assert.ok(!bitStuff(s).out.includes("111111"));
  }
});
