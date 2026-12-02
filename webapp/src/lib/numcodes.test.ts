import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BCD_2421, HALF, SINGLE, addFlags, bcdDigitAdd, decodeFloat, encodeFloat, fromGray, hammingData, hammingEncode, hammingSyndrome,
  interpret, lookahead, nonRestoringDivide, restoringDivide, shiftAddMultiply, subDiminished, subRadix, toGray,
} from "./numcodes.ts";

test("signed interpretations of 4-bit patterns", () => {
  assert.deepEqual(interpret(0b1011, 4), { unsigned: 11, signMag: -3, ones: -4, twos: -5 });
  assert.deepEqual(interpret(0b1000, 4), { unsigned: 8, signMag: -0, ones: -7, twos: -8 });
  assert.deepEqual(interpret(0b0110, 4), { unsigned: 6, signMag: 6, ones: 6, twos: 6 });
});

test("complement subtraction equals M − N in every base 2–16", () => {
  for (let r = 2; r <= 16; r++)
    for (let m = 0; m < r ** 2; m += 3)
      for (let n = 0; n < r ** 2; n += 5) {
        assert.equal(subRadix(m, n, r, 2).result, m - n, `r's r=${r} ${m}-${n}`);
        const d = subDiminished(m, n, r, 2).result;
        assert.equal(d === 0 ? 0 : d, m - n, `(r-1)'s r=${r} ${m}-${n}`);
      }
});

test("flags", () => {
  assert.deepEqual(addFlags(0x7f, 1, 8), { res: 0x80, N: 1, Z: 0, C: 0, V: 1 });
  assert.deepEqual(addFlags(0xff, 1, 8), { res: 0, N: 0, Z: 1, C: 1, V: 0 });
  assert.deepEqual(addFlags(5, 7, 8, true), { res: 0xfe, N: 1, Z: 0, C: 0, V: 0 }); // borrow → C = 0
  assert.deepEqual(addFlags(0x80, 1, 8, true), { res: 0x7f, N: 0, Z: 0, C: 1, V: 1 });
});

test("codes", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(BCD_2421), [0, 1, 2, 3, 4, 11, 12, 13, 14, 15]);
  for (let d = 0; d < 10; d++) assert.equal(BCD_2421(9 - d), 15 - BCD_2421(d)); // self-complementing
  for (let i = 0; i < 256; i++) {
    assert.equal(fromGray(toGray(i)), i);
    assert.equal((toGray(i) ^ toGray(i + 1)).toString(2).split("1").length - 1, 1);
  }
});

test("Hamming(7,4): every single flip is located", () => {
  for (let d = 0; d < 16; d++) {
    const w = hammingEncode(d);
    assert.equal(hammingSyndrome(w), 0);
    assert.equal(hammingData(w), d);
    for (let p = 1; p <= 7; p++) {
      const x = [...w];
      x[p] ^= 1;
      assert.equal(hammingSyndrome(x), p);
    }
  }
});

test("IEEE-754 single matches Float32Array", () => {
  const dv = new DataView(new ArrayBuffer(4));
  const vals = [0, -0, 1, -2.5, 0.1, 1 / 3, 3.4e38, 3.5e38, 1e-40, 1.4e-45, 7e-46, -Infinity, 65504, 123456789, 1.17549435e-38];
  for (const v of vals) {
    dv.setFloat32(0, v);
    assert.equal(encodeFloat(v, SINGLE), dv.getUint32(0), `encode ${v}`);
    assert.ok(Object.is(decodeFloat(dv.getUint32(0), SINGLE).value, dv.getFloat32(0)), `decode ${v}`);
  }
  for (let i = 0; i < 2000; i++) {
    const v = (Math.random() - 0.5) * 2 ** (Math.random() * 300 - 150);
    dv.setFloat32(0, v);
    assert.equal(encodeFloat(v, SINGLE), dv.getUint32(0), `encode ${v}`);
  }
});

test("IEEE-754 half edge cases", () => {
  assert.equal(encodeFloat(65504, HALF), 0x7bff); // max
  assert.equal(encodeFloat(65520, HALF), 0x7c00); // rounds up to ∞
  assert.equal(encodeFloat(2 ** -24, HALF), 0x0001); // min subnormal
  assert.equal(encodeFloat(2 ** -25, HALF), 0x0000); // tie → even (0)
  assert.equal(encodeFloat(-0, HALF), 0x8000);
  assert.equal(encodeFloat(1, HALF), 0x3c00);
  assert.equal(encodeFloat(0.1, HALF), 0x2e66);
  assert.equal(encodeFloat(2049, HALF), 0x6800); // 2049 tie → 2048 (even)
  assert.equal(decodeFloat(0x7e00, HALF).kind, "nan");
  assert.equal(decodeFloat(0x03ff, HALF).value, 1023 * 2 ** -24);
  for (let b = 0; b < 0x7c00; b++) assert.equal(encodeFloat(decodeFloat(b, HALF).value, HALF), b); // every finite half round-trips
});

test("shift-and-add multiply", () => {
  for (let b = 0; b < 16; b++) for (let q = 0; q < 16; q++) assert.equal(shiftAddMultiply(b, q, 4).product, b * q);
});

test("restoring and non-restoring division", () => {
  for (const n of [4, 5])
    for (let x = 0; x < 2 ** n; x++)
      for (let m = 1; m < 2 ** n; m++) {
        for (const f of [restoringDivide, nonRestoringDivide]) {
          const r = f(x, m, n);
          assert.equal(r.quotient, Math.floor(x / m), `${f.name} ${x}/${m}`);
          assert.equal(r.remainder, x % m, `${f.name} ${x}%${m}`);
        }
      }
});

test("carry lookahead and BCD adder", () => {
  for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (const c of [0, 1]) assert.equal(lookahead(a, b, c, 4).sum, a + b + c);
  for (let a = 0; a < 10; a++)
    for (let b = 0; b < 10; b++)
      for (const c of [0, 1]) {
        const r = bcdDigitAdd(a, b, c);
        assert.equal(r.cout * 10 + r.digit, a + b + c);
      }
});
