import { useState, type ReactNode } from "react";
import { Panel, Slider, Stat, Switch, bin } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { bcdDigitAdd, lookahead } from "../../lib/numcodes";
import { cn } from "../../utils/cn";
import { BitRow } from "./Stepper";

const C = "#22d3ee";
const bit = (v: number, i: number) => (v >> i) & 1;

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="w-28 text-[13px] text-mute">{label}</span>
      {children}
    </div>
  );
}

/* ── Adder-subtractor: XOR every B bit with M, feed M into C₀ ── */

export function AddSub() {
  const { t, tf } = useLang();
  const [a, setA] = useState(0b0110);
  const [b, setB] = useState(0b0011);
  const [m, setM] = useState(1);
  const bx = b ^ (m ? 15 : 0);
  const r = lookahead(a, bx, m, 4);
  const res = r.sum & 15;
  const v = r.C[4] ^ r.C[3];
  const sg = (x: number) => (x & 8 ? x - 16 : x);
  return (
    <Panel title={t("4-bit adder-subtractor")}>
      <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <Row label="A"><BitRow value={a} n={4} onChange={setA} color={C} /></Row>
          <Row label="B"><BitRow value={b} n={4} onChange={setB} color={C} /></Row>
          <Row label={<Switch on={!!m} onChange={(x) => setM(x ? 1 : 0)} label={m ? t("M = 1 · subtract") : t("M = 0 · add")} color="#fb923c" />}>
            <span />
          </Row>
          <Row label="B ⊕ M"><BitRow value={bx} n={4} color="#fb923c" /><span className="font-mono text-[13px] text-dim" dir="ltr">C₀ = M = {m}</span></Row>
          <div className="h-px bg-line" />
          <Row label={t("Result")}>
            <BitRow value={res} n={4} color="#34d399" />
            <span className="font-mono text-sm text-ink" dir="ltr">
              {sg(a)} {m ? "−" : "+"} {sg(b)} = {sg(res)}
            </span>
          </Row>
        </div>
        <div className="grid content-start gap-3">
          <Stat label="C₄" value={r.C[4]} sub={m ? t("1 = no borrow (A ≥ B unsigned)") : t("unsigned carry-out")} />
          <Stat label="V = C₄ ⊕ C₃" value={v} color={v ? "#fb7185" : undefined} sub={v ? tf("signed overflow — true answer {x}", { x: m ? sg(a) - sg(b) : sg(a) + sg(b) }) : t("no signed overflow")} />
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-mute">
        {t("One control line does it all: B ⊕ 0 = B and B ⊕ 1 = B′, so with M = 1 each XOR gate inverts its B bit (the 1's complement) and the same M entering as the first carry adds the final 1 — A + B′ + 1 = A − B in 2's complement.")}
      </p>
    </Panel>
  );
}

/* ── Carry lookahead ───────────────────────────────────── */

export function Lookahead() {
  const { t, tf } = useLang();
  const [a, setA] = useState(0b1011);
  const [b, setB] = useState(0b0110);
  const [c0, setC0] = useState(0);
  const [n, setN] = useState(16);
  const r = lookahead(a, b, c0, 4);
  const term = (k: number) => {
    // Cₖ = Gₖ₋₁ + Pₖ₋₁Gₖ₋₂ + … + Pₖ₋₁…P₀C₀
    const parts: { s: string; v: number }[] = [];
    for (let j = k - 1; j >= -1; j--) {
      const ps = [];
      let v = 1;
      for (let i = k - 1; i > j; i--) {
        ps.push(`P${i}`);
        v &= r.P[i];
      }
      const last = j >= 0 ? `G${j}` : "C0";
      v &= j >= 0 ? r.G[j] : c0;
      parts.push({ s: ps.join("") + last, v });
    }
    return parts;
  };
  const bars = [
    { label: t("Ripple carry"), v: 2 * n, color: "#fb7185" },
    { label: t("4-bit CLA blocks, rippling"), v: 2 * (n / 4) + 4, color: "#fbbf24" },
    { label: t("One-level lookahead"), v: 4, color: "#34d399" },
  ];
  const maxBar = 2 * 64;
  return (
    <Panel title={t("Carry-lookahead — every carry in two gate levels")}>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <Row label="A"><BitRow value={a} n={4} onChange={setA} color={C} /></Row>
          <Row label="B"><BitRow value={b} n={4} onChange={setB} color={C} /></Row>
          <Row label="C₀"><BitRow value={c0} n={1} onChange={setC0} color={C} /></Row>
          <table className="font-mono text-[13px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim">
                <th className="pe-3 text-start">i</th>
                {[3, 2, 1, 0].map((i) => <th key={i} className="px-2">{i}</th>)}
              </tr>
            </thead>
            <tbody>
              {[
                ["Gᵢ = AᵢBᵢ", r.G],
                ["Pᵢ = Aᵢ⊕Bᵢ", r.P],
                ["Cᵢ", r.C],
                ["Sᵢ = Pᵢ⊕Cᵢ", r.S],
              ].map(([lab, arr]) => (
                <tr key={lab as string} className="border-t border-line/50">
                  <td className="py-1 pe-3 text-mute">{lab as string}</td>
                  {[3, 2, 1, 0].map((i) => (
                    <td key={i} className={cn("px-2 py-1 text-center font-bold", (arr as number[])[i] ? "text-logic" : "text-dim")}>{(arr as number[])[i]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-[13px] text-mute" dir="ltr">
            <span className="font-mono">{bin(a, 4)} + {bin(b, 4)} + {c0} = {r.C[4]}{bin(r.sum & 15, 4)}</span>
          </div>
        </div>
        <div className="space-y-1.5 font-mono text-[13px]" dir="ltr">
          {[1, 2, 3, 4].map((k) => {
            const parts = term(k);
            return (
              <div key={k} className="rounded-lg border border-line bg-bg/40 px-3 py-1.5">
                <span className="font-bold text-ink">C{k}</span> ={" "}
                {parts.map((p, i) => (
                  <span key={i}>
                    {i > 0 && <span className="text-dim"> + </span>}
                    <span className={p.v ? "font-bold text-logic" : "text-dim"}>{p.s}</span>
                  </span>
                ))}
                <span className="ms-2 text-dim">= {r.C[k]}</span>
              </div>
            );
          })}
          <p className="pt-1 font-sans text-[12px] leading-relaxed text-dim" dir="auto">
            {t("Generate: this stage makes a carry on its own. Propagate: it passes an incoming carry along. Expanding Cᵢ₊₁ = Gᵢ + PᵢCᵢ gives every carry as one AND-OR straight from the inputs — the lit term is the one producing the carry.")}
          </p>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-line bg-bg/40 p-3.5">
        <Slider label={t("Adder width (bits)")} value={n} min={4} max={64} step={4} onChange={setN} color={C} />
        <div className="mt-3 space-y-2">
          {bars.map((x) => (
            <div key={x.label as string} className="grid grid-cols-[minmax(0,11rem)_1fr_3rem] items-center gap-3 text-[13px]">
              <span className="text-mute">{x.label}</span>
              <div className="h-3 rounded bg-white/5">
                <div className="h-3 rounded transition-all duration-300" style={{ width: `${(x.v / maxBar) * 100}%`, background: x.color }} />
              </div>
              <span className="font-mono text-ink">{x.v}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-dim">
          {tf("Gate levels to the last sum bit (AND-OR = 2 levels, XOR = 1). The one-level design needs AND gates with up to {f} inputs at this width, so real adders use 4-bit lookahead groups and a second lookahead level over the group P and G signals.", { f: n + 1 })}
        </p>
      </div>
    </Panel>
  );
}

/* ── BCD adder ─────────────────────────────────────────── */

export function BcdAdder() {
  const { t, tf } = useLang();
  const [a, setA] = useState(8);
  const [b, setB] = useState(7);
  const [cin, setCin] = useState(0);
  const r = bcdDigitAdd(a, b, cin);
  const z = r.z & 15;
  const z8z4 = bit(z, 3) & bit(z, 2);
  const z8z2 = bit(z, 3) & bit(z, 1);
  return (
    <Panel title={t("BCD adder — add in binary, correct by 6")}>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Slider label={t("Digit A")} value={a} min={0} max={9} onChange={setA} color={C} />
        <Slider label={t("Digit B")} value={b} min={0} max={9} onChange={setB} color={C} />
        <Switch on={!!cin} onChange={(x) => setCin(x ? 1 : 0)} label={tf("carry in = {c}", { c: cin })} color={C} />
      </div>
      <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-2 font-mono text-[15px]" dir="ltr">
          <div className="flex justify-between gap-4"><span className="text-dim">A</span><span className="text-ink">{bin(a, 4)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-dim">+ B + Cin</span><span className="text-ink">{bin(b, 4)} + {cin}</span></div>
          <div className="flex justify-between gap-4 border-t border-line pt-1"><span className="text-dim">K Z₈Z₄Z₂Z₁</span><span className="font-bold text-[#fbbf24]">{r.k} {bin(z, 4)}</span><span className="text-dim">= {r.z}</span></div>
          <div className={cn("flex justify-between gap-4", !r.fix && "opacity-40")}><span className="text-dim">+ 0110</span><span className="text-ink">{r.fix ? "0110" : "0000"}</span></div>
          <div className="flex justify-between gap-4 border-t border-line pt-1"><span className="text-dim">Cout S</span><span className="font-bold text-good">{r.cout} {bin(r.digit, 4)}</span><span className="text-dim">= {r.cout}{r.digit}₁₀</span></div>
        </div>
        <div className="space-y-2 text-[13px] text-mute">
          <div className="rounded-lg border border-line bg-bg/40 px-3 py-2 font-mono" dir="ltr">
            Cout = <span className={r.k ? "font-bold text-logic" : ""}>K</span> + <span className={z8z4 ? "font-bold text-logic" : ""}>Z₈Z₄</span> + <span className={z8z2 ? "font-bold text-logic" : ""}>Z₈Z₂</span> = {r.cout}
          </div>
          <p className="leading-relaxed">
            {r.fix
              ? t("The binary sum is above 9, so it is not a valid BCD digit. Adding 6 skips the six unused codes 1010–1111: the low four bits become the right digit and the carry goes to the next decade.")
              : t("The binary sum is 9 or less — already a valid BCD digit, so the second adder adds 0.")}
          </p>
          <p className="leading-relaxed text-dim">{t("A second 4-bit adder adds 0110 when Cout = 1. Chain one such stage per decimal digit.")}</p>
        </div>
      </div>
    </Panel>
  );
}

/* ── Full subtractor and magnitude comparator ──────────── */

export function Comparator() {
  const { t } = useLang();
  const [x, setX] = useState(0b101);
  const [a, setA] = useState(0b1010);
  const [b, setB] = useState(0b1001);
  const [xi, yi, bi] = [bit(x, 2), bit(x, 1), bit(x, 0)];
  const d = xi ^ yi ^ bi;
  const bout = ((1 - xi) & yi) | ((1 - xi) & bi) | (yi & bi);
  const eq = [0, 1, 2, 3].map((i) => 1 - (bit(a, i) ^ bit(b, i)));
  const gt = [3, 2, 1, 0].map((i) => ({ s: [3, 2, 1].filter((j) => j > i).map((j) => `x${j}`).join("") + `A${i}B${i}′`, v: [3, 2, 1].filter((j) => j > i).every((j) => eq[j]) && bit(a, i) && !bit(b, i) ? 1 : 0 }));
  const lt = [3, 2, 1, 0].map((i) => ({ s: [3, 2, 1].filter((j) => j > i).map((j) => `x${j}`).join("") + `A${i}′B${i}`, v: [3, 2, 1].filter((j) => j > i).every((j) => eq[j]) && !bit(a, i) && bit(b, i) ? 1 : 0 }));
  const out = (lab: string, terms: { s: string; v: number }[]) => (
    <div className="rounded-lg border border-line bg-bg/40 px-3 py-1.5 font-mono text-[13px]" dir="ltr">
      <span className="font-bold text-ink">{lab}</span> ={" "}
      {terms.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="text-dim"> + </span>}
          <span className={p.v ? "font-bold text-logic" : "text-dim"}>{p.s}</span>
        </span>
      ))}
      <span className="ms-2 text-dim">= {terms.some((p) => p.v) ? 1 : 0}</span>
    </div>
  );
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
      <Panel title={t("Full subtractor")}>
        <div className="mb-3"><BitRow value={x} n={3} onChange={setX} color={C} label={(i) => ["Bin", "y", "x"][i]} /></div>
        <table className="w-full text-center font-mono text-[13px]" dir="ltr">
          <thead>
            <tr className="text-[11px] text-dim"><th>x</th><th>y</th><th>Bin</th><th className="text-logic">D</th><th className="text-logic">Bout</th></tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }, (_, r) => {
              const [p, q, s] = [bit(r, 2), bit(r, 1), bit(r, 0)];
              return (
                <tr key={r} className={r === x ? "bg-logic/15 text-ink" : "text-dim"}>
                  <td>{p}</td><td>{q}</td><td>{s}</td><td className="font-bold">{p ^ q ^ s}</td><td className="font-bold">{((1 - p) & q) | ((1 - p) & s) | (q & s)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-2 font-mono text-[12px] text-mute" dir="ltr">D = x⊕y⊕Bin = {d} · Bout = x′y + x′Bin + yBin = {bout}</div>
        <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-dim">{t("Same difference bit as the full adder's sum; the borrow is the carry with x complemented. In practice designers skip it and use the adder-subtractor instead.")}</p>
      </Panel>
      <Panel title={t("4-bit magnitude comparator")}>
        <div className="mb-3 space-y-2">
          <Row label="A"><BitRow value={a} n={4} onChange={setA} color={C} /><span className="font-mono text-xs text-dim">{a}</span></Row>
          <Row label="B"><BitRow value={b} n={4} onChange={setB} color={C} /><span className="font-mono text-xs text-dim">{b}</span></Row>
          <Row label="xᵢ = (Aᵢ⊕Bᵢ)′"><BitRow value={eq.reduce((v, e, i) => v | (e << i), 0)} n={4} color="#fbbf24" /></Row>
        </div>
        <div className="space-y-1.5">
          {out("(A = B)", [{ s: "x3x2x1x0", v: eq.every(Boolean) ? 1 : 0 }])}
          {out("(A > B)", gt)}
          {out("(A < B)", lt)}
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-dim">
          {t("Scan from the MSB: the first position where the bits differ decides. Each term says “all higher bits equal, and here A has the 1” (or B has it). The lit term is the deciding position.")}
        </p>
      </Panel>
    </div>
  );
}
