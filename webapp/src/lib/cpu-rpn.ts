/* Infix → reverse Polish (shunting-yard, step by step), stack evaluation, and code for 0/1/2/3-address machines. */

export type Tok = { kind: "num" | "var"; text: string } | { kind: "op"; text: "+" | "-" | "*" | "/" } | { kind: "(" | ")"; text: string };

const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };

export function tokenize(src: string): { toks: Tok[]; error: string | null } {
  const toks: Tok[] = [];
  const re = /\s*(?:(\d+)|([A-Za-z]\w*)|([-+*/()]))/y;
  let i = 0;
  src = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  while (i < src.length) {
    if (/^\s*$/.test(src.slice(i))) break;
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) return { toks, error: src.slice(i).trim()[0] };
    i = re.lastIndex;
    if (m[1]) toks.push({ kind: "num", text: m[1] });
    else if (m[2]) toks.push({ kind: "var", text: m[2].toUpperCase() });
    else if (m[3] === "(" || m[3] === ")") toks.push({ kind: m[3], text: m[3] });
    else toks.push({ kind: "op", text: m[3] as "+" });
  }
  return { toks, error: null };
}

export interface RpnStep {
  tok: string;
  action: "output" | "push" | "pop" | "paren" | "flush";
  ops: string[]; // operator stack after the step
  out: string[]; // output after the step
}

/** Shunting-yard with a record of every move. Throws "syntax" on malformed input. */
export function toRpn(src: string): { rpn: string[]; steps: RpnStep[] } {
  const { toks, error } = tokenize(src);
  if (error || !toks.length) throw new Error("syntax");
  const ops: string[] = [];
  const out: string[] = [];
  const steps: RpnStep[] = [];
  const snap = (tok: string, action: RpnStep["action"]) => steps.push({ tok, action, ops: ops.slice(), out: out.slice() });
  let expectOperand = true;
  for (const t of toks) {
    if (t.kind === "num" || t.kind === "var") {
      if (!expectOperand) throw new Error("syntax");
      out.push(t.text);
      snap(t.text, "output");
      expectOperand = false;
    } else if (t.kind === "op") {
      if (expectOperand) throw new Error("syntax");
      while (ops.length && ops[ops.length - 1] !== "(" && PREC[ops[ops.length - 1]] >= PREC[t.text]) {
        out.push(ops.pop()!);
        snap(t.text, "pop");
      }
      ops.push(t.text);
      snap(t.text, "push");
      expectOperand = true;
    } else if (t.kind === "(") {
      if (!expectOperand) throw new Error("syntax");
      ops.push("(");
      snap("(", "push");
    } else {
      if (expectOperand) throw new Error("syntax");
      while (ops.length && ops[ops.length - 1] !== "(") out.push(ops.pop()!);
      if (!ops.length) throw new Error("syntax");
      ops.pop();
      snap(")", "paren");
    }
  }
  if (expectOperand) throw new Error("syntax");
  while (ops.length) {
    const o = ops.pop()!;
    if (o === "(") throw new Error("syntax");
    out.push(o);
  }
  snap("end", "flush");
  return { rpn: out, steps };
}

export const isOp = (s: string) => s in PREC;

/** Evaluates RPN on a stack (integer division truncates). Returns the stack after every token. */
export function evalRpn(rpn: string[], vars: Record<string, number>): { stacks: number[][]; value: number } {
  const st: number[] = [];
  const stacks: number[][] = [];
  for (const t of rpn) {
    if (isOp(t)) {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : b === 0 ? NaN : Math.trunc(a / b));
    } else st.push(/^\d+$/.test(t) ? Number(t) : vars[t] ?? 0);
    stacks.push(st.slice());
  }
  return { stacks, value: st[0] };
}

export const variables = (rpn: string[]) => [...new Set(rpn.filter((t) => /^[A-Z]/.test(t)))];

/* ── code generation ── */

type Node = string | { op: string; l: Node; r: Node };
const NAME: Record<string, string> = { "+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV" };

function tree(rpn: string[]): Node {
  const st: Node[] = [];
  for (const t of rpn) {
    if (isOp(t)) {
      const r = st.pop()!;
      const l = st.pop()!;
      st.push({ op: t, l, r });
    } else st.push(t);
  }
  return st[0];
}
const opnd = (n: string) => (/^\d+$/.test(n) ? `#${n}` : n);

export type Format = 3 | 2 | 1 | 0 | "ls";

/** Code for `dest = expr` on a machine with the given number of address fields ("ls" = load/store RISC). */
export function codegen(rpn: string[], dest: string, fmt: Format): string[] {
  const root = tree(rpn);
  const code: string[] = [];
  let reg = 0;
  let tmp = 0;
  if (fmt === 0) {
    for (const t of rpn) code.push(isOp(t) ? NAME[t] : `PUSH ${opnd(t)}`);
    code.push(`POP ${dest}`);
  } else if (fmt === 1) {
    const gen = (n: Node) => {
      if (typeof n === "string") return code.push(`LOAD ${opnd(n)}`);
      if (typeof n.r === "string") {
        gen(n.l);
        code.push(`${NAME[n.op]} ${opnd(n.r)}`);
      } else {
        gen(n.r);
        const t = `T${++tmp}`;
        code.push(`STORE ${t}`);
        gen(n.l);
        code.push(`${NAME[n.op]} ${t}`);
      }
    };
    gen(root);
    code.push(`STORE ${dest}`);
  } else if (fmt === 2) {
    const gen = (n: Node): string => {
      if (typeof n === "string") {
        const r = `R${++reg}`;
        code.push(`MOV ${r}, ${opnd(n)}`);
        return r;
      }
      const a = gen(n.l);
      const b = typeof n.r === "string" ? opnd(n.r) : gen(n.r);
      code.push(`${NAME[n.op]} ${a}, ${b}`);
      return a;
    };
    code.push(`MOV ${dest}, ${gen(root)}`);
  } else if (fmt === 3) {
    const gen = (n: Node, d?: string): string => {
      if (typeof n === "string") return opnd(n);
      const a = gen(n.l);
      const b = gen(n.r);
      const r = d ?? `R${++reg}`;
      code.push(`${NAME[n.op]} ${r}, ${a}, ${b}`);
      return r;
    };
    if (typeof root === "string") code.push(`MOV ${dest}, ${opnd(root)}`);
    else gen(root, dest);
  } else {
    const gen = (n: Node): string => {
      if (typeof n === "string") {
        const r = `R${++reg}`;
        code.push(/^\d+$/.test(n) ? `LDI ${r}, #${n}` : `LOAD ${r}, ${n}`);
        return r;
      }
      const a = gen(n.l);
      const b = gen(n.r);
      code.push(`${NAME[n.op]} ${a}, ${a}, ${b}`);
      return a;
    };
    code.push(`STORE ${dest}, ${gen(root)}`);
  }
  return code;
}

/** Operand references to memory (named variables and temporaries) in a code sequence. */
export const memRefs = (code: string[]) =>
  code.reduce((n, line) => n + (line.split(/[\s,]+/).slice(1).filter((o) => /^[A-Z]/.test(o) && !/^R\d+$/.test(o)).length), 0);
