import { useState } from "react";
import { Button, Panel, Segmented, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

/* Mano's general-register CPU: 7 registers, two MUXes, an ALU and a destination decoder, driven by a 14-bit control word. */

const C = "#a78bfa";
const OPS: { code: string; name: string; rtl: (a: string, b: string) => string; f: (a: number, b: number) => number }[] = [
  { code: "00000", name: "TSFA", rtl: (a) => a, f: (a) => a },
  { code: "00001", name: "INCA", rtl: (a) => `${a} + 1`, f: (a) => a + 1 },
  { code: "00010", name: "ADD", rtl: (a, b) => `${a} + ${b}`, f: (a, b) => a + b },
  { code: "00101", name: "SUB", rtl: (a, b) => `${a} − ${b}`, f: (a, b) => a - b },
  { code: "00110", name: "DECA", rtl: (a) => `${a} − 1`, f: (a) => a - 1 },
  { code: "01000", name: "AND", rtl: (a, b) => `${a} ∧ ${b}`, f: (a, b) => a & b },
  { code: "01010", name: "OR", rtl: (a, b) => `${a} ∨ ${b}`, f: (a, b) => a | b },
  { code: "01100", name: "XOR", rtl: (a, b) => `${a} ⊕ ${b}`, f: (a, b) => a ^ b },
  { code: "01110", name: "COMA", rtl: (a) => `${a}′`, f: (a) => ~a },
  { code: "10000", name: "SHRA", rtl: (a) => `shr ${a}`, f: (a) => (a & 0x80) | (a >> 1) },
  { code: "11000", name: "SHLA", rtl: (a) => `shl ${a}`, f: (a) => a << 1 },
];
const SRC = ["Input", "R1", "R2", "R3", "R4", "R5", "R6", "R7"];
const DST = ["None", "R1", "R2", "R3", "R4", "R5", "R6", "R7"];
const bin3 = (n: number) => n.toString(2).padStart(3, "0");
const b8 = (n: number) => (n & 0xff).toString(2).padStart(8, "0");

const EXAMPLES: { a: number; b: number; d: number; op: string }[] = [
  { a: 2, b: 3, d: 1, op: "SUB" }, // R1 ← R2 − R3
  { a: 4, b: 5, d: 4, op: "OR" }, // R4 ← R4 ∨ R5
  { a: 6, b: 0, d: 6, op: "INCA" }, // R6 ← R6 + 1
  { a: 1, b: 0, d: 7, op: "TSFA" }, // R7 ← R1
  { a: 2, b: 0, d: 0, op: "TSFA" }, // Output ← R2
  { a: 0, b: 0, d: 0, op: "TSFA" }, // Output ← Input
  { a: 4, b: 0, d: 4, op: "SHLA" }, // R4 ← shl R4
  { a: 5, b: 5, d: 5, op: "XOR" }, // R5 ← 0
];
const INIT = [0, 23, 9, 12, 5, 77, 200];

export function GeneralRegs() {
  const { t, tf } = useLang();
  const [regs, setRegs] = useState(INIT);
  const [input, setInput] = useState(42);
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [d, setD] = useState(1);
  const [op, setOp] = useState("SUB");
  const [flash, setFlash] = useState<number | null>(null);
  const o = OPS.find((x) => x.name === op)!;
  const val = (sel: number) => (sel === 0 ? input : regs[sel - 1]);
  const usesB = o.rtl("A", "B").includes("B");
  const out = o.f(val(a), val(b)) & 0xff;
  const rtl = `${DST[d] === "None" ? "Output" : DST[d]} ← ${o.rtl(SRC[a], SRC[b])}`;

  const clock = () => {
    if (d) setRegs((r) => r.map((v, i) => (i === d - 1 ? out : v)));
    setFlash(d);
  };

  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Panel title={t("Register file and ALU")} bodyClassName="space-y-3">
        <div className="grid grid-cols-4 gap-1.5 font-mono text-xs" dir="ltr">
          <div className={cn("rounded-lg border px-2 py-1", a === 0 || (usesB && b === 0) ? "border-sky-400/70 bg-sky-400/10" : "border-line")}>
            <div className="font-bold text-sky-400">{t("Input")}</div>
            <input type="number" min={0} max={255} value={input} onChange={(e) => setInput(Math.max(0, Math.min(255, Number(e.target.value) || 0)))} className="w-full bg-transparent text-ink outline-none" aria-label="Input" />
          </div>
          {regs.map((v, i) => {
            const n = i + 1;
            const isA = a === n;
            const isB = usesB && b === n;
            return (
              <div
                key={n}
                className={cn("rounded-lg border px-2 py-1 transition-colors", d === n ? "border-cpu bg-cpu/15" : isA || isB ? "border-sky-400/70 bg-sky-400/10" : "border-line", flash === n && "pop")}
                onAnimationEnd={() => setFlash(null)}
              >
                <div className="flex justify-between font-bold"><span className="text-cpu">R{n}</span><span className="text-[9px] text-sky-400">{isA ? "A" : ""}{isB ? "B" : ""}</span></div>
                <div className="text-ink">{v}</div>
              </div>
            );
          })}
        </div>
        <div className="rounded-xl border border-line bg-bg/50 p-3 font-mono text-xs" dir="ltr">
          <div className="text-mute">A bus = {SRC[a]} = {val(a)} <span className="text-dim">({b8(val(a))})</span></div>
          {usesB && <div className="text-mute">B bus = {SRC[b]} = {val(b)} <span className="text-dim">({b8(val(b))})</span></div>}
          <div className="mt-1 text-ink">ALU {o.name} → {out} <span className="text-dim">({b8(out)})</span></div>
          <div className="mt-1 text-sm font-bold text-cpu">{rtl}</div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" color={C} onClick={clock}>{t("Clock ↑")}</Button>
          <Button variant="ghost" onClick={() => setRegs(INIT)}>{t("↺ Reset")}</Button>
          <span className="text-[11px] text-dim">{t("8-bit registers; results wrap around.")}</span>
        </div>
      </Panel>

      <Panel title={t("Control word (14 bits)")} right={<Tag color={C}>{bin3(a)} {bin3(b)} {bin3(d)} {o.code}</Tag>} bodyClassName="space-y-3">
        <div className="grid grid-cols-4 gap-1 text-center font-mono" dir="ltr">
          {[["SELA", bin3(a), "#38bdf8"], ["SELB", bin3(b), "#34d399"], ["SELD", bin3(d), "#a78bfa"], ["OPR", o.code, "#fbbf24"]].map(([n, v, c]) => (
            <div key={n} className="rounded-md border py-1" style={{ borderColor: c + "66", background: c + "14" }}>
              <div className="text-[10px] font-bold" style={{ color: c }}>{n}</div>
              <div className="text-sm text-ink">{v}</div>
            </div>
          ))}
        </div>
        {[
          ["SELA", a, setA, SRC],
          ["SELB", b, setB, SRC],
          ["SELD", d, setD, DST],
        ].map(([label, v, set, names]) => (
          <div key={label as string}>
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{label as string}</div>
            <Segmented value={v as number} onChange={set as (n: number) => void} color={C} options={(names as string[]).map((s, i) => ({ value: i, label: s === "Input" ? t("Input") : s === "None" ? t("None") : s }))} />
          </div>
        ))}
        <div>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">OPR</div>
          <Segmented value={op} onChange={setOp} color="#fbbf24" options={OPS.map((x) => ({ value: x.name, label: x.name, title: x.code }))} />
        </div>
        <div>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Examples")}</div>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {EXAMPLES.map((e, i) => {
              const eo = OPS.find((x) => x.name === e.op)!;
              const label = `${e.d ? DST[e.d] : "Output"} ← ${e.op === "XOR" && e.a === e.b ? "0" : eo.rtl(SRC[e.a], SRC[e.b])}`;
              return (
                <Button key={i} className="!px-2 !py-0.5 !font-mono !text-[11px]" onClick={() => { setA(e.a); setB(e.b); setD(e.d); setOp(e.op); }}>
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {tf("One clock does the whole micro-operation: the two MUXes put registers on the A and B buses, the ALU computes, and the decoder loads the result into one register. 3 + 3 + 3 + 5 = 14 bits name all {n} combinations the hardware can do in that clock.", { n: (8 * 8 * 8 * OPS.length).toLocaleString() })}
        </p>
      </Panel>
    </div>
  );
}
