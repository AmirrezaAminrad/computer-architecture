import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Slider, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { codegen, memRefs, toRpn, type Format } from "../../lib/cpu-rpn";
import { cn } from "../../utils/cn";

const C = "#a78bfa";

/* ── the same statement on machines with 3, 2, 1 and 0 address fields ── */

const FORMATS: { f: Format; name: string; note: string }[] = [
  { f: 3, name: "Three-address", note: "short programs, long instructions" },
  { f: 2, name: "Two-address", note: "destination doubles as a source" },
  { f: 1, name: "One-address (accumulator)", note: "AC is the implied operand; needs temporaries" },
  { f: 0, name: "Zero-address (stack)", note: "operands are implied on the stack" },
  { f: "ls", name: "Load/store (RISC)", note: "only LOAD and STORE touch memory" },
];

function AddressCount() {
  const { t, ts, tf } = useLang();
  const [expr, setExpr] = useState("(A+B)*(C+D)");
  const rpn = useMemo(() => {
    try {
      return toRpn(expr).rpn;
    } catch {
      return null;
    }
  }, [expr]);
  return (
    <Panel title={t("X = expression, in five instruction formats")} bodyClassName="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm text-ink" dir="ltr">X =</span>
        <input value={expr} onChange={(e) => setExpr(e.target.value)} dir="ltr" spellCheck={false} aria-label={ts("Expression")}
          className="w-56 rounded-lg border border-line bg-bg/70 px-3 py-1 font-mono text-sm text-ink outline-none focus:border-cpu" />
        {["(A+B)*(C+D)", "A*B+C*D", "A-B/(C+D)"].map((p) => (
          <Button key={p} className="!px-2 !py-0.5 !font-mono !text-[11px]" active={expr === p} onClick={() => setExpr(p)}>{p}</Button>
        ))}
      </div>
      {!rpn ? (
        <p className="text-sm text-bad">{t("Not a valid expression. Use letters, whole numbers, + − × / and parentheses.")}</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {FORMATS.map(({ f, name, note }) => {
            const code = codegen(rpn, "X", f);
            return (
              <div key={String(f)} className="flex flex-col rounded-xl border border-line bg-bg/40 p-2.5">
                <div className="text-xs font-bold text-cpu">{t(name)}</div>
                <div className="mb-1.5 text-[10px] text-dim">{t(note)}</div>
                <div className="flex-1 font-mono text-[11px] leading-5 text-ink" dir="ltr">
                  {code.map((l, i) => <div key={i}>{l}</div>)}
                </div>
                <div className="mt-2 border-t border-line pt-1.5 text-[11px] text-mute">
                  {tf("{n} instructions · {m} memory operands", { n: code.length, m: memRefs(code) })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

/* ── how many bits does each field get? ── */

function FieldSizer() {
  const { t, tf } = useLang();
  const [n, setN] = useState(13); // address bits: memory has 2^n words
  const [w, setW] = useState(18); // word = instruction length
  const [r, setR] = useState(0); // register field bits
  const [ind, setInd] = useState(false);
  const op = w - n - r - (ind ? 1 : 0);
  const fields = [
    ...(ind ? [{ k: "I", b: 1, c: "#fbbf24" }] : []),
    { k: "opcode", b: op, c: "#38bdf8" },
    ...(r ? [{ k: "reg", b: r, c: "#34d399" }] : []),
    { k: "address", b: n, c: C },
  ];
  return (
    <Panel title={t("Sizing an instruction format")} bodyClassName="grid items-start grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Slider label={tf("Memory: 2^{n} words", { n })} value={n} min={8} max={24} onChange={setN} color={C} format={(v) => (2 ** v).toLocaleString()} />
        <Slider label={t("Word (instruction) length")} value={w} min={12} max={64} onChange={setW} color={C} format={(v) => `${v}`} />
        <Slider label={t("Register field")} value={r} min={0} max={6} onChange={setR} color={C} format={(v) => (v ? `R = ${2 ** v}` : "—")} />
        <Switch on={ind} onChange={setInd} label={t("Direct/indirect bit")} color={C} />
        <div className="flex flex-wrap gap-1.5">
          <Button className="!px-2 !py-0.5 !text-[11px]" onClick={() => { setN(13); setW(18); setR(0); setInd(false); }}><span dir="ltr">8192 × 18</span></Button>
          <Button className="!px-2 !py-0.5 !text-[11px]" onClick={() => { setN(20); setW(48); setR(5); setInd(false); }}><span dir="ltr">2²⁰ × 48, R = 32</span></Button>
          <Button className="!px-2 !py-0.5 !text-[11px]" onClick={() => { setN(12); setW(16); setR(0); setInd(true); }}>{t("Basic Computer")}</Button>
        </div>
      </div>
      <div className="space-y-3">
        {op > 0 ? (
          <>
            <div className="flex overflow-hidden rounded-lg border border-line font-mono text-[11px]" dir="ltr">
              {fields.map((f) => (
                <div key={f.k} className="border-e border-line px-1 py-2 text-center last:border-e-0" style={{ flex: f.b, background: f.c + "1a", color: f.c }}>
                  <div className="font-bold">{f.k}</div>
                  <div>{f.b}</div>
                </div>
              ))}
            </div>
            <p className="text-sm text-mute">
              {tf("opcode = {w} − {parts} = {op} bits → at most {k} different instructions.", {
                w,
                parts: [ind ? "1" : null, r ? String(r) : null, String(n)].filter(Boolean).join(" − "),
                op,
                k: (2 ** op).toLocaleString(),
              })}
            </p>
          </>
        ) : (
          <p className="text-sm text-bad">{t("The fields no longer fit: there are no bits left for the opcode.")}</p>
        )}
        <p className="text-xs leading-relaxed text-dim">
          {t("Addressing 2^n words needs n address bits; a register field needs log₂(registers) bits; whatever is left of the word is the opcode.")}
        </p>
      </div>
    </Panel>
  );
}

/* ── addressing modes on Mano's two-word "load to AC" example ── */

type Mode = "direct" | "immediate" | "indirect" | "relative" | "indexed" | "register" | "regind" | "autoinc" | "autodec";
const MODES: { id: Mode; name: string; rule: string }[] = [
  { id: "direct", name: "Direct", rule: "EA = address field" },
  { id: "immediate", name: "Immediate", rule: "operand = address field (EA = its own location)" },
  { id: "indirect", name: "Indirect", rule: "EA = M[address field]" },
  { id: "relative", name: "Relative", rule: "EA = PC + address field" },
  { id: "indexed", name: "Indexed", rule: "EA = XR + address field" },
  { id: "register", name: "Register", rule: "operand = R1 (no memory)" },
  { id: "regind", name: "Register indirect", rule: "EA = R1" },
  { id: "autoinc", name: "Autoincrement", rule: "EA = R1, then R1 ← R1 + 1" },
  { id: "autodec", name: "Autodecrement", rule: "R1 ← R1 − 1, then EA = R1" },
];
const MEM0: Record<number, number> = { 399: 450, 400: 700, 500: 800, 600: 900, 702: 325, 800: 300 };

function AddrModes() {
  const { t, ts, tf, isFa } = useLang();
  const [mode, setMode] = useState<Mode>("direct");
  const [pc, setPc] = useState(200);
  const [r1, setR1] = useState(400);
  const [xr, setXr] = useState(100);
  const [field, setField] = useState(500);
  const m = (a: number) => MEM0[a] ?? 0;
  const next = pc + 2; // PC after fetching both words
  const r: { ea: number | null; op: number; r1: number } = (() => {
    switch (mode) {
      case "direct": return { ea: field, op: m(field), r1 };
      case "immediate": return { ea: pc + 1, op: field, r1 };
      case "indirect": return { ea: m(field), op: m(m(field)), r1 };
      case "relative": return { ea: next + field, op: m(next + field), r1 };
      case "indexed": return { ea: xr + field, op: m(xr + field), r1 };
      case "register": return { ea: null, op: r1, r1 };
      case "regind": return { ea: r1, op: m(r1), r1 };
      case "autoinc": return { ea: r1, op: m(r1), r1: r1 + 1 };
      case "autodec": return { ea: r1 - 1, op: m(r1 - 1), r1: r1 - 1 };
    }
  })();
  const cells = [...new Set([pc, pc + 1, pc + 2, ...Object.keys(MEM0).map(Number), ...(r.ea !== null ? [r.ea] : [])])].sort((a, b) => a - b);
  const num = (label: string, v: number, set: (n: number) => void) => (
    <label className="text-xs text-mute" dir="ltr">
      {label} =
      <input type="number" value={v} onChange={(e) => set(Number(e.target.value) || 0)} className="ms-1 w-20 rounded-md border border-line bg-bg/70 px-2 py-1 font-mono text-ink outline-none focus:border-cpu" />
    </label>
  );
  return (
    <Panel title={t("Addressing modes: where is the operand?")} bodyClassName="space-y-4">
      <Segmented value={mode} onChange={setMode} color={C} options={MODES.map((x) => ({ value: x.id, label: t(x.name) }))} />
      <div className="flex flex-wrap gap-3">
        {num("PC", pc, setPc)}
        {num("R1", r1, setR1)}
        {num("XR", xr, setXr)}
        {num(ts("address field"), field, setField)}
        <Button variant="ghost" className="!text-xs" onClick={() => { setPc(200); setR1(400); setXr(100); setField(500); }}>{t("↺ Reset")}</Button>
      </div>
      <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-2">
          <div className="rounded-xl border border-cpu/40 bg-cpu/10 p-3 font-mono text-sm" dir="ltr">
            <div className="text-xs text-dim" dir={isFa ? "rtl" : "ltr"}>{t(MODES.find((x) => x.id === mode)!.rule)}</div>
            <div className="mt-1 text-ink">EA = {r.ea === null ? "—" : r.ea}</div>
            <div className="text-ink">AC ← {r.op}</div>
            {r.r1 !== r1 && <div className="text-amber-300">R1 → {r.r1}</div>}
          </div>
          <p className="text-xs leading-relaxed text-mute">
            {tf("A two-word instruction “load to AC” sits at {a} and {b}; its second word is the address field. Relative mode adds the PC as it is after the fetch ({c}), not the address of the instruction.", { a: pc, b: pc + 1, c: next })}
          </p>
        </div>
        <div className="max-h-60 overflow-y-auto rounded-xl border border-line bg-bg/40 p-1.5 font-mono text-[11px]" dir="ltr">
          {cells.map((a) => (
            <div key={a} className={cn("flex justify-between rounded px-2 py-0.5", a === r.ea && "bg-cpu/25 text-ink", a === pc || a === pc + 1 ? "text-sky-300" : "text-mute")}>
              <span className="text-dim">{a}</span>
              <span>{a === pc ? "LOAD AC · mode" : a === pc + 1 ? `${field}` : a === pc + 2 ? t("next instruction") : m(a)}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

export function Formats() {
  return (
    <div className="space-y-5">
      <AddressCount />
      <FieldSizer />
      <AddrModes />
    </div>
  );
}
