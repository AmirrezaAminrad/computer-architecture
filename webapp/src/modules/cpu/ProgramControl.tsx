import { useState } from "react";
import { Button, Panel, Segmented, Slider, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

const C = "#a78bfa";
const b8 = (n: number) => (n & 0xff).toString(2).padStart(8, "0");
const sgn = (n: number) => (n & 0x80 ? (n & 0xff) - 256 : n & 0xff);

/* ── status bits and conditional branches ── */

function FlagsAndBranches() {
  const { t, tf } = useLang();
  const [a, setA] = useState(0x58);
  const [b, setB] = useState(0x3c);
  const [op, setOp] = useState<"add" | "sub">("sub");
  // subtraction is A + B′ + 1, so C = 1 means "no borrow" (A ≥ B unsigned)
  const bb = op === "sub" ? ~b & 0xff : b;
  const raw = a + bb + (op === "sub" ? 1 : 0);
  const f = raw & 0xff;
  const c7 = ((a & 0x7f) + (bb & 0x7f) + (op === "sub" ? 1 : 0)) >> 7; // carry into bit 7
  const C8 = raw >> 8;
  const S = f >> 7;
  const Z = f === 0 ? 1 : 0;
  const V = c7 ^ C8;
  const flags = { C: C8, S, Z, V };
  const BR: [string, string, boolean, string][] = [
    ["BZ", "Z = 1", Z === 1, "zero"],
    ["BNZ", "Z = 0", Z === 0, "not zero"],
    ["BC", "C = 1", C8 === 1, "carry"],
    ["BNC", "C = 0", C8 === 0, "no carry"],
    ["BP", "S = 0", S === 0, "plus"],
    ["BM", "S = 1", S === 1, "minus"],
    ["BV", "V = 1", V === 1, "overflow"],
    ["BNV", "V = 0", V === 0, "no overflow"],
  ];
  const ua = a & 0xff, ub = b & 0xff, sa = sgn(a), sb = sgn(b);
  const CMP: [string, string, boolean][] = [
    ["BHI", "A > B", ua > ub], ["BHE", "A ≥ B", ua >= ub], ["BLO", "A < B", ua < ub], ["BLOE", "A ≤ B", ua <= ub],
    ["BGT", "A > B", sa > sb], ["BGE", "A ≥ B", sa >= sb], ["BLT", "A < B", sa < sb], ["BLE", "A ≤ B", sa <= sb],
    ["BE", "A = B", ua === ub], ["BNE", "A ≠ B", ua !== ub],
  ];
  return (
    <Panel title={t("Status bits from the ALU, and the branches they decide")} bodyClassName="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-3">
        <Slider label={`A = ${a} (${sa})`} value={a} min={0} max={255} onChange={setA} color={C} format={(v) => b8(v)} />
        <Slider label={`B = ${b} (${sb})`} value={b} min={0} max={255} onChange={setB} color={C} format={(v) => b8(v)} />
        <div className="flex flex-wrap items-center gap-2">
          <Segmented value={op} onChange={setOp} color={C} options={[{ value: "add", label: "A + B" }, { value: "sub", label: "A − B" }]} />
          {[[0x7f, 0x01], [0x80, 0x01], [0x3c, 0x3c], [0x10, 0xf0]].map(([x, y]) => (
            <Button key={`${x}-${y}`} className="!px-2 !py-0.5 !font-mono !text-[11px]" onClick={() => { setA(x); setB(y); }}>{x},{y}</Button>
          ))}
        </div>
        <div className="rounded-xl border border-line bg-bg/50 p-3 font-mono text-sm" dir="ltr">
          <div className="text-mute">{b8(a)}</div>
          <div className="text-mute">{op === "sub" ? "+" : "+"} {b8(bb)}{op === "sub" ? " + 1   (B′ + 1)" : ""}</div>
          <div className="border-t border-line text-ink">{C8} {b8(f)} <span className="text-dim">= {f} / {sgn(f)}</span></div>
        </div>
        <div className="flex gap-2" dir="ltr">
          {Object.entries(flags).map(([k, v]) => (
            <span key={k} className={cn("rounded-md border px-2.5 py-1 font-mono text-sm font-bold", v ? "border-good/60 bg-good/15 text-good" : "border-line text-dim")}>{k}={v}</span>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {t("C: carry out of bit 7. S: the sign bit of the result. Z: the result is all zeros. V: the carry into bit 7 differs from the carry out, so a signed result does not fit. For A − B the ALU adds B′ + 1, so C = 1 means no borrow.")}
        </p>
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" dir="ltr">
          {BR.map(([m, cond, taken, word]) => (
            <div key={m} className={cn("rounded-lg border px-2 py-1 font-mono text-xs", taken ? "border-good/60 bg-good/10" : "border-line opacity-60")}>
              <div className="font-bold text-ink">{m}</div>
              <div className="text-dim">{cond}</div>
              <div className="font-sans text-[10px] text-mute" dir="auto">{t(word)}</div>
            </div>
          ))}
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-dim">{op === "sub" ? t("After A − B (compare)") : t("Compare branches assume A − B")}</div>
        <div className={cn("grid grid-cols-2 gap-1.5 sm:grid-cols-5", op !== "sub" && "opacity-40")} dir="ltr">
          {CMP.map(([m, cond, taken], i) => (
            <div key={m} className={cn("rounded-lg border px-2 py-1 font-mono text-xs", taken && op === "sub" ? "border-good/60 bg-good/10" : "border-line")}>
              <div className="font-bold text-ink">{m}</div>
              <div className="text-dim">{cond}</div>
              <div className="font-sans text-[10px] text-mute" dir="auto">{i < 4 ? t("unsigned") : i < 8 ? t("signed") : t("either")}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-mute">
          {tf("Unsigned, A = {ua} and B = {ub}; signed, A = {sa} and B = {sb}. The same bit pattern can be greater as unsigned and smaller as signed, which is why there are two sets of compare branches.", { ua, ub, sa, sb })}
        </p>
      </div>
    </Panel>
  );
}

/* ── call and return through a memory stack ── */

const CALLS: { pc: number; act: "start" | "call" | "ret"; target?: number; where: string }[] = [
  { pc: 100, act: "start", where: "MAIN" },
  { pc: 102, act: "call", target: 300, where: "MAIN" },
  { pc: 303, act: "call", target: 500, where: "SUB1" },
  { pc: 504, act: "ret", where: "SUB2" },
  { pc: 306, act: "call", target: 500, where: "SUB1" },
  { pc: 504, act: "ret", where: "SUB2" },
  { pc: 309, act: "ret", where: "SUB1" },
];

function CallReturn() {
  const { t, tf } = useLang();
  const [k, setK] = useState(0);
  // replay steps 1…k
  let sp = 4000;
  const stack: number[] = [];
  let pc = 100;
  let rtl: string[] = [];
  for (let i = 1; i <= k; i++) {
    const s = CALLS[i];
    if (s.act === "call") {
      sp -= 1;
      stack.push(s.pc + 1);
      rtl = ["SP ← SP − 1", `M[SP] ← PC (${s.pc + 1})`, `PC ← ${s.target}`];
      pc = s.target!;
    } else {
      const r = stack.pop()!;
      rtl = [`PC ← M[SP] (${r})`, "SP ← SP + 1"];
      sp += 1;
      pc = r;
    }
  }
  const nxt = CALLS[k + 1];
  const where = pc >= 500 ? "SUB2" : pc >= 300 ? "SUB1" : "MAIN";
  return (
    <Panel title={t("Subroutine call and return on a stack")} bodyClassName="grid items-start grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" color={C} onClick={() => setK(k + 1)} disabled={!nxt}>
            {nxt ? (nxt.act === "call" ? tf("{w} executes CALL {t}", { w: nxt.where, t: nxt.target! }) : tf("{w} executes RET", { w: nxt.where })) : t("back in MAIN")}
          </Button>
          <Button variant="ghost" onClick={() => setK(0)}>{t("↺ Reset")}</Button>
          <Tag color={C}>PC = {pc} · {where}</Tag>
          <Tag color="#38bdf8">SP = {sp}</Tag>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs" dir="ltr">
          {["MAIN", "SUB1", "SUB2"].map((w, i) => (
            <span key={w} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-dim">→</span>}
              <span className={cn("rounded border px-2 py-0.5", w === where ? "border-cpu bg-cpu/15 text-ink" : "border-line text-dim")}>{w} @{[100, 300, 500][i]}</span>
            </span>
          ))}
        </div>
        <div className="min-h-[3.5rem] rounded-lg border border-line bg-bg/50 px-3 py-2 font-mono text-[11px] text-ink" dir="ltr">
          {rtl.length ? rtl.map((l) => <div key={l}>{l}</div>) : <span className="font-sans text-dim" dir="auto">{t("MAIN is running.")}</span>}
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {t("CALL pushes the address of the next instruction and jumps; RET pops it back into PC. Because every call gets its own stack word, SUB1 can call SUB2 (or itself) and each return still finds the right way home. The Basic Computer's BSA stores the return address inside the subroutine instead, so it cannot recurse.")}
        </p>
      </div>
      <div className="flex flex-col gap-1 font-mono text-xs" dir="ltr">
        {[3997, 3998, 3999, 4000].map((addr) => {
          const idx = 4000 - addr - 1;
          const v = addr < 4000 && idx < stack.length ? stack[idx] : null;
          return (
            <div key={addr} className={cn("flex justify-between rounded border px-2 py-0.5", addr === sp && sp < 4000 ? "border-cpu bg-cpu/15" : "border-line")}>
              <span className="text-dim">{addr}</span>
              <span className="text-ink">{addr === 4000 ? "…" : v ?? ""}</span>
              <span className="w-8 text-end text-cpu">{addr === sp ? "◂SP" : ""}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

/* ── the three kinds of interrupt ── */

const EVENTS: { e: string; kind: 0 | 1 | 2 }[] = [
  { e: "A key is pressed", kind: 0 },
  { e: "The timer runs out", kind: 0 },
  { e: "Power is failing", kind: 0 },
  { e: "A disk transfer finishes", kind: 0 },
  { e: "Divide by zero", kind: 1 },
  { e: "Arithmetic overflow", kind: 1 },
  { e: "Invalid opcode", kind: 1 },
  { e: "Stack overflow", kind: 1 },
  { e: "A system-call instruction (SVC)", kind: 2 },
];
const KINDS = [
  { name: "External", color: "#38bdf8", what: "A device outside the CPU asks for attention: I/O, timers, power. It arrives at any moment, unrelated to the instruction running." },
  { name: "Internal (trap)", color: "#fbbf24", what: "The program itself caused an error condition. It happens at the same instruction every time the program runs with the same data." },
  { name: "Software", color: "#34d399", what: "A special instruction asks for it on purpose, to switch to supervisor mode and call the operating system." },
];

function InterruptKinds() {
  const { t } = useLang();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <Panel title={t("Three kinds of interrupt")} bodyClassName="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {EVENTS.map((x, i) => (
          <Button key={i} className="!px-2 !py-1 !text-xs" active={sel === i} onClick={() => setSel(i)}>{t(x.e)}</Button>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        {KINDS.map((k, i) => {
          const on = sel !== null && EVENTS[sel].kind === i;
          return (
            <div key={k.name} className="rounded-xl border p-3 transition-all" style={{ borderColor: on ? k.color : "#223052", background: on ? k.color + "14" : undefined }}>
              <div className="text-sm font-bold" style={{ color: k.color }}>{t(k.name)}</div>
              <p className="mt-1 text-xs leading-relaxed text-mute">{t(k.what)}</p>
            </div>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-mute">
        {t("Unlike a subroutine call, an interrupt is started by hardware, its service address comes from hardware rather than an address field, and besides PC the CPU must save the program status word (the status bits and mode) so the interrupted program can continue as if nothing happened.")}
      </p>
    </Panel>
  );
}

export function ProgramControl() {
  return (
    <div className="space-y-5">
      <FlagsAndBranches />
      <CallReturn />
      <InterruptKinds />
    </div>
  );
}
