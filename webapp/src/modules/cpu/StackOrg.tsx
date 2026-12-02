import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Slider, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { evalRpn, isOp, toRpn, variables } from "../../lib/cpu-rpn";
import { cn } from "../../utils/cn";

const C = "#a78bfa";
const SIZE = 8; // shortcut: an 8-word register stack (Mano's has 64) so every word fits on screen

/* ── push / pop on a register stack or a memory stack ── */

function StackMachine() {
  const { t, ts, tf } = useLang();
  const [kind, setKind] = useState<"reg" | "mem">("reg");
  const [words, setWords] = useState<number[]>(Array(SIZE).fill(0));
  const [sp, setSp] = useState(0);
  const [full, setFull] = useState(false);
  const [empty, setEmpty] = useState(true);
  const [dr, setDr] = useState(5);
  const [last, setLast] = useState<string[]>([]);
  // memory stack: SP starts at 4001 and grows down; the stack area is 3994…4000 here
  const [msp, setMsp] = useState(4001);
  const [mwords, setMwords] = useState<Record<number, number>>({});

  const reset = () => {
    setWords(Array(SIZE).fill(0));
    setSp(0); setFull(false); setEmpty(true); setMsp(4001); setMwords({}); setLast([]);
  };
  const push = () => {
    if (kind === "reg") {
      if (full) return setLast([ts("FULL = 1: push refused (overflow)")]);
      const nsp = (sp + 1) % SIZE;
      setSp(nsp);
      setWords((w) => w.map((v, i) => (i === nsp ? dr : v)));
      setFull(nsp === 0);
      setEmpty(false);
      setLast(["SP ← SP + 1", `M[SP] ← DR (${dr})`, `if (SP = 0) then FULL ← 1`, "EMTY ← 0"]);
    } else {
      if (msp <= 3994) return setLast([ts("stack limit reached (overflow)")]);
      setMsp(msp - 1);
      setMwords((m) => ({ ...m, [msp - 1]: dr }));
      setLast(["SP ← SP − 1", `M[SP] ← DR (${dr})`]);
    }
    setDr((v) => (v * 3 + 1) % 100);
  };
  const pop = () => {
    if (kind === "reg") {
      if (empty) return setLast([ts("EMTY = 1: pop refused (underflow)")]);
      setDr(words[sp]);
      const nsp = (sp - 1 + SIZE) % SIZE;
      setSp(nsp);
      setEmpty(nsp === 0);
      setFull(false);
      setLast([`DR ← M[SP] (${words[sp]})`, "SP ← SP − 1", "if (SP = 0) then EMTY ← 1", "FULL ← 0"]);
    } else {
      if (msp >= 4001) return setLast([ts("stack is empty (underflow)")]);
      setDr(mwords[msp]);
      setMsp(msp + 1);
      setLast([`DR ← M[SP] (${mwords[msp]})`, "SP ← SP + 1"]);
    }
  };

  return (
    <Panel
      title={t("Push and pop")}
      right={<Segmented value={kind} onChange={(k) => { setKind(k); reset(); }} color={C} options={[{ value: "reg", label: t("register stack") }, { value: "mem", label: t("memory stack") }]} />}
      bodyClassName="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]"
    >
      <div className="space-y-1 font-mono text-xs" dir="ltr">
        {kind === "reg"
          ? Array.from({ length: SIZE }, (_, k) => SIZE - 1 - k).map((i) => (
              <div key={i} className={cn("flex items-center justify-between rounded border px-2 py-0.5", i === sp && !empty ? "border-cpu bg-cpu/15" : "border-line")}>
                <span className="text-dim">{i}</span>
                <span className="text-ink">{words[i]}</span>
                <span className="w-8 text-end text-cpu">{i === sp ? "◂SP" : ""}</span>
              </div>
            ))
          : [3994, 3995, 3996, 3997, 3998, 3999, 4000, 4001].map((a) => (
              <div key={a} className={cn("flex items-center justify-between rounded border px-2 py-0.5", a === msp && msp < 4001 ? "border-cpu bg-cpu/15" : "border-line", a === 4001 && "border-dashed opacity-60")}>
                <span className="text-dim">{a}</span>
                <span className="text-ink">{a < 4001 && a >= msp ? mwords[a] : a === 4001 ? "data…" : ""}</span>
                <span className="w-8 text-end text-cpu">{a === msp ? "◂SP" : ""}</span>
              </div>
            ))}
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" dir="ltr">
          <Tag color="#38bdf8">DR = {dr}</Tag>
          <Tag color={C}>SP = {kind === "reg" ? sp.toString(2).padStart(3, "0") : msp}</Tag>
          {kind === "reg" && <Tag color={full ? "#fb7185" : "#62709b"}>FULL = {+full}</Tag>}
          {kind === "reg" && <Tag color={empty ? "#fbbf24" : "#62709b"}>EMTY = {+empty}</Tag>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" color={C} onClick={push}>{t("PUSH")}</Button>
          <Button onClick={pop}>{t("POP")}</Button>
          <Button variant="ghost" onClick={reset}>{t("↺ Reset")}</Button>
        </div>
        <div className="min-h-[4.5rem] rounded-lg border border-line bg-bg/50 px-3 py-2 font-mono text-[11px] text-ink" dir="ltr">
          {last.map((l) => <div key={l}>{l}</div>)}
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {kind === "reg"
            ? tf("SP points at the top word. With a {n}-word stack SP has {b} bits, so incrementing past {m} wraps to 0: that wrap is exactly when FULL is set. Mano's stack has 64 words and a 6-bit SP.", { n: SIZE, b: 3, m: SIZE - 1 })
            : t("A memory stack is just part of main memory. Here it starts at 4001 and grows down, toward the program and data at lower addresses; push decrements SP first, pop increments it after. Real CPUs check SP against limit registers to catch overflow.")}
        </p>
      </div>
    </Panel>
  );
}

/* ── infix → RPN → evaluate ── */

function RpnLab() {
  const { t, tf } = useLang();
  const [expr, setExpr] = useState("(A+B)*(C+D)");
  const [vals, setVals] = useState<Record<string, number>>({ A: 3, B: 4, C: 5, D: 6 });
  const [k, setK] = useState(99);
  const parsed = useMemo(() => {
    try {
      return toRpn(expr);
    } catch {
      return null;
    }
  }, [expr]);
  const vars = parsed ? variables(parsed.rpn) : [];
  const ev = parsed ? evalRpn(parsed.rpn, vals) : null;
  const n = parsed?.rpn.length ?? 0;
  const kk = Math.min(k, n);

  return (
    <Panel title={t("Infix → reverse Polish → stack")} bodyClassName="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-[200px] flex-1 text-xs text-mute">
          {t("Expression")}
          <input
            value={expr}
            onChange={(e) => { setExpr(e.target.value); setK(99); }}
            dir="ltr"
            spellCheck={false}
            className="mt-1 w-full rounded-lg border border-line bg-bg/70 px-3 py-1.5 font-mono text-sm text-ink outline-none focus:border-cpu"
          />
        </label>
        {vars.map((v) => (
          <label key={v} className="text-xs text-mute" dir="ltr">
            {v} =
            <input
              type="number"
              value={vals[v] ?? 0}
              onChange={(e) => setVals((o) => ({ ...o, [v]: Number(e.target.value) || 0 }))}
              className="ms-1 w-16 rounded-md border border-line bg-bg/70 px-2 py-1 font-mono text-ink outline-none"
            />
          </label>
        ))}
        <div className="flex gap-1.5">
          {["(A+B)*(C+D)", "A*B+C*D", "(3*4)+(5*6)", "A-B*(C-D)/E"].map((p) => (
            <Button key={p} className="!px-2 !py-0.5 !font-mono !text-[11px]" active={expr === p} onClick={() => { setExpr(p); setK(99); }}>{p}</Button>
          ))}
        </div>
      </div>
      {!parsed ? (
        <p className="text-sm text-bad">{t("Not a valid expression. Use letters, whole numbers, + − × / and parentheses.")}</p>
      ) : (
        <div className="grid items-start grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("1 · Conversion (operator stack)")}</div>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-line bg-bg/40" dir="ltr">
              <table className="w-full font-mono text-[11px]">
                <thead className="sticky top-0 bg-surface text-[10px] uppercase tracking-widest text-dim">
                  <tr><th className="px-2 py-1 text-start">tok</th><th className="px-2 py-1 text-start">ops</th><th className="px-2 py-1 text-start">output</th></tr>
                </thead>
                <tbody>
                  {parsed.steps.map((s, i) => (
                    <tr key={i} className="border-t border-line/30">
                      <td className={cn("px-2 py-0.5", s.action === "pop" ? "text-amber-300" : "text-ink")}>{s.tok}{s.action === "pop" ? " ⤓" : ""}</td>
                      <td className="px-2 py-0.5 text-cpu">{s.ops.join(" ")}</td>
                      <td className="px-2 py-0.5 text-mute">{s.out.join(" ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-mute">
              {t("Operands go straight to the output. An operator first pops every operator of equal or higher precedence, then waits on the stack; a closing parenthesis pops back to its opening one.")}
            </p>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("2 · Evaluation (operand stack)")}</div>
            <div className="mb-3 flex flex-wrap gap-1 font-mono text-sm" dir="ltr">
              {parsed.rpn.map((tok, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setK(i + 1)}
                  className={cn("rounded border px-1.5 py-0.5 transition-colors", i < kk ? (isOp(tok) ? "border-amber-400/60 text-amber-300" : "border-cpu/60 text-ink") : "border-line text-dim", i === kk - 1 && "bg-white/10")}
                >
                  {tok}
                </button>
              ))}
            </div>
            <Slider label={t("Tokens read")} value={kk} min={0} max={n} onChange={setK} color={C} />
            <div className="mt-3 flex min-h-[7rem] flex-col-reverse items-start gap-1" dir="ltr">
              {(kk ? ev!.stacks[kk - 1] : []).map((v, i, arr) => (
                <div key={`${i}-${v}`} className={cn("rise-in w-28 rounded border px-2 py-0.5 text-center font-mono text-sm", i === arr.length - 1 ? "border-cpu bg-cpu/15 text-ink" : "border-line text-mute")}>
                  {Number.isNaN(v) ? "÷0" : v}
                </div>
              ))}
              <div className="text-[10px] uppercase tracking-widest text-dim">{t("top ↑")}</div>
            </div>
            <p className="mt-2 text-xs text-mute">
              {kk === n ? tf("Result: {v}. A stack machine needs no addresses for this: every operator takes its operands from the top and pushes the answer back.", { v: Number.isNaN(ev!.value) ? "÷0" : ev!.value }) : t("A number or variable is pushed; an operator pops two, computes and pushes the result.")}
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}

export function StackOrg() {
  return (
    <div className="space-y-5">
      <StackMachine />
      <RpnLab />
    </div>
  );
}
