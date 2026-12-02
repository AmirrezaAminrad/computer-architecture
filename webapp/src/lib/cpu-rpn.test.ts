import assert from "node:assert/strict";
import { test } from "node:test";
import { codegen, evalRpn, memRefs, toRpn } from "./cpu-rpn.ts";

test("infix to RPN", () => {
  assert.deepEqual(toRpn("(A+B)*(C+D)").rpn, ["A", "B", "+", "C", "D", "+", "*"]);
  assert.deepEqual(toRpn("A*B+C*D").rpn, ["A", "B", "*", "C", "D", "*", "+"]);
  assert.deepEqual(toRpn("A-B-C").rpn, ["A", "B", "-", "C", "-"]); // left-associative
  assert.deepEqual(toRpn("3*4+5*6").rpn, ["3", "4", "*", "5", "6", "*", "+"]);
  for (const bad of ["A+", "(A", "A)", "A B", "", "A+*B", "A$B"]) assert.throws(() => toRpn(bad), /syntax/, bad);
});

test("stack evaluation", () => {
  const r = evalRpn(toRpn("(3*4)+(5*6)").rpn, {});
  assert.equal(r.value, 42);
  assert.deepEqual(r.stacks.map((s) => s.length), [1, 2, 1, 2, 3, 2, 1]);
  assert.equal(evalRpn(toRpn("(A+B)*(C+D)").rpn, { A: 1, B: 2, C: 3, D: 4 }).value, 21);
});

test("code for X = (A+B)*(C+D) on each format", () => {
  const rpn = toRpn("(A+B)*(C+D)").rpn;
  assert.deepEqual(codegen(rpn, "X", 3), ["ADD R1, A, B", "ADD R2, C, D", "MUL X, R1, R2"]);
  assert.deepEqual(codegen(rpn, "X", 2), ["MOV R1, A", "ADD R1, B", "MOV R2, C", "ADD R2, D", "MUL R1, R2", "MOV X, R1"]);
  assert.deepEqual(codegen(rpn, "X", 1), ["LOAD C", "ADD D", "STORE T1", "LOAD A", "ADD B", "MUL T1", "STORE X"]);
  assert.deepEqual(codegen(rpn, "X", 0), ["PUSH A", "PUSH B", "ADD", "PUSH C", "PUSH D", "ADD", "MUL", "POP X"]);
  assert.equal(codegen(rpn, "X", "ls").length, 8);
  assert.equal(memRefs(codegen(rpn, "X", 3)), 5);
  assert.equal(memRefs(codegen(rpn, "X", 1)), 7);
});

test("accumulator code keeps operand order for SUB", () => {
  assert.deepEqual(codegen(toRpn("A-(B+C)").rpn, "X", 1), ["LOAD B", "ADD C", "STORE T1", "LOAD A", "SUB T1", "STORE X"]);
});
