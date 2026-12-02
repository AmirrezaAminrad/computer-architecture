import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Slider } from "../../components/ui";
import { GateShape, Lamp, SvgSwitch, Wire } from "../../components/gates";
import { useLang } from "../../lib/i18n";
import { termOf } from "../../lib/qm";
import { minimizeDc } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";
import { Wave, clockWave } from "./Wave";

const O = "#fb923c";

/* ── 1. SR latch from cross-coupled NOR or NAND gates ──── */

export function SrLatch() {
  const { t } = useLang();
  const [kind, setKind] = useState<"nor" | "nand">("nor");
  // inputs as drawn: NOR takes S, R (active high); NAND takes S′, R′ (active low)
  const idle = kind === "nor" ? 0 : 1;
  const [s, setS] = useState(idle);
  const [r, setR] = useState(idle);
  const [q, setQ] = useState(0);
  const [qn, setQn] = useState(1);
  const [note, setNote] = useState<"" | "race">("");

  const settle = (s2: number, r2: number, q0: number, qn0: number) => {
    let a = q0;
    let b = qn0;
    for (let i = 0; i < 4; i++) {
      // NOR: Q = (R + Q′)′, Q′ = (S + Q)′ ; NAND: Q = (S′·Q′)′, Q′ = (R′·Q)′
      const na = kind === "nor" ? 1 - (r2 | b) : 1 - (s2 & b);
      const nb = kind === "nor" ? 1 - (s2 | na) : 1 - (r2 & na);
      a = na;
      b = nb;
    }
    return [a, b];
  };
  const apply = (s2: number, r2: number) => {
    const both = kind === "nor" ? s === 1 && r === 1 : s === 0 && r === 0;
    const released = kind === "nor" ? s2 === 0 && r2 === 0 : s2 === 1 && r2 === 1;
    setS(s2);
    setR(r2);
    if (both && released) {
      // both gates see the same thing and race; whichever is faster wins
      const w = Math.random() < 0.5 ? 1 : 0;
      setQ(w);
      setQn(1 - w);
      setNote("race");
      return;
    }
    const [a, b] = settle(s2, r2, q, qn);
    setQ(a);
    setQn(b);
    setNote("");
  };
  const switchKind = (k: "nor" | "nand") => {
    setKind(k);
    const v = k === "nor" ? 0 : 1;
    setS(v);
    setR(v);
    setQ(0);
    setQn(1);
    setNote("");
  };
  const forbidden = q === qn;
  const g = kind === "nor" ? "NOR" : "NAND";
  const sl = kind === "nor" ? "S" : "S′";
  const rl = kind === "nor" ? "R" : "R′";
  const rows =
    kind === "nor"
      ? [["0", "0", t("hold")], ["0", "1", t("reset, Q = 0")], ["1", "0", t("set, Q = 1")], ["1", "1", t("forbidden: Q = Q′ = 0")]]
      : [["1", "1", t("hold")], ["1", "0", t("reset, Q = 0")], ["0", "1", t("set, Q = 1")], ["0", "0", t("forbidden: Q = Q′ = 1")]];
  const cur = rows.findIndex((x) => Number(x[0]) === s && Number(x[1]) === r);
  // NOR: R drives the Q gate; NAND: S′ drives the Q gate
  const topIn = kind === "nor" ? r : s;
  const botIn = kind === "nor" ? s : r;
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
      <Panel title={t("SR latch — two gates holding each other")} right={<Segmented value={kind} onChange={switchKind} color={O} options={[{ value: "nor", label: "NOR" }, { value: "nand", label: "NAND" }]} />} bodyClassName="overflow-x-auto">
        <div dir="ltr">
          <svg width={420} height={230} className="max-w-full">
            <SvgSwitch x={30} cy={56} value={topIn} label={kind === "nor" ? rl : sl} onToggle={() => (kind === "nor" ? apply(s, 1 - r) : apply(1 - s, r))} />
            <SvgSwitch x={30} cy={174} value={botIn} label={kind === "nor" ? sl : rl} onToggle={() => (kind === "nor" ? apply(1 - s, r) : apply(s, 1 - r))} />
            <Wire pts={[[82, 56], [170, 56]]} on={!!topIn} />
            <Wire pts={[[82, 174], [170, 174]]} on={!!botIn} />
            <GateShape type={g} x={170} y={30} out={q} />
            <GateShape type={g} x={170} y={120} out={qn} />
            {/* outputs and cross-coupling */}
            <Wire pts={[[252, 70], [320, 70]]} on={!!q} />
            <Wire pts={[[252, 160], [320, 160]]} on={!!qn} />
            <Wire pts={[[290, 70], [290, 100], [140, 120], [140, 146], [170, 146]]} on={!!q} w={2} />
            <Wire pts={[[290, 160], [290, 130], [150, 110], [150, 84], [170, 84]]} on={!!qn} w={2} />
            <Lamp x={336} y={70} value={q} label="Q" />
            <Lamp x={336} y={160} value={qn} label="Q′" />
          </svg>
        </div>
        {note === "race" && <p className="mt-2 max-w-sm text-[13px] font-semibold text-[#fbbf24]">{t("Both inputs were released together: the two gates raced and the latch fell into a random state. Run it again and it may land the other way.")}</p>}
        {forbidden && <p className="mt-2 max-w-sm text-[13px] font-semibold text-bad">{t("Q and Q′ are equal — the outputs are no longer complements. This is why the combination is forbidden.")}</p>}
      </Panel>
      <Panel title={t("Function table")}>
        <table className="w-full max-w-sm text-center font-mono text-[14px]" dir="ltr">
          <thead>
            <tr className="text-[11px] text-dim"><th className="pb-1">{sl}</th><th>{rl}</th><th className="text-start">→</th></tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={i} className={cn("border-t border-line/50", i === cur ? (i === 3 ? "bg-bad/15 text-bad" : "bg-[#fb923c]/15 text-ink") : "text-dim")}>
                <td className="py-1.5">{x[0]}</td><td>{x[1]}</td><td className="text-start font-sans text-[13px]">{x[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {t("Feedback is what makes it remember: each gate's output is an input of the other, so once set, the pair keeps itself set after the input goes away. The NAND version is the same circuit with active-low inputs. A clocked latch adds two gates in front so S and R only reach the pair while the clock is 1.")}
        </p>
      </Panel>
    </div>
  );
}

/* ── 2. D latch vs master-slave vs edge-triggered ──────── */

const T2 = 40;
const P2 = 10;

export function LatchVsEdge() {
  const { t } = useLang();
  const clk = useMemo(() => clockWave(T2, P2), []);
  const [d, setD] = useState<number[]>(() => Array.from({ length: T2 }, (_, i) => (i >= 3 && i < 8) || (i >= 16 && i < 18) || (i >= 26 && i < 37) ? 1 : 0));
  const sim = useMemo(() => {
    const latch: number[] = [];
    const ms: number[] = [];
    const edge: number[] = [];
    let l = 0, m = 0, sl = 0, e = 0;
    for (let i = 0; i < T2; i++) {
      if (clk[i]) l = d[i];
      if (clk[i]) m = d[i];
      else sl = m;
      if (clk[i] && !clk[i - 1]) e = d[i];
      latch.push(l);
      ms.push(sl);
      edge.push(e);
    }
    return { latch, ms, edge };
  }, [clk, d]);
  const slot = 14;
  const labelW = 70;
  const rowH = 30;
  const rises = clk.flatMap((v, i) => (v && !clk[i - 1] ? [i] : []));
  const falls = clk.flatMap((v, i) => (!v && clk[i - 1] ? [i] : []));
  return (
    <Panel title={t("Level vs edge: same D, three storage elements")}>
      <p className="mb-3 text-[13px] text-mute">{t("Click the D row to draw your own input — try a short pulse while the clock is high.")}</p>
      <Wave
        labelW={labelW}
        slot={slot}
        rowH={rowH}
        marks={[...rises, ...falls]}
        rows={[
          { label: "CLK", values: clk, color: "#98a4cb" },
          { label: "D", values: d, color: "#fbbf24" },
          { label: "Q latch", values: sim.latch },
          { label: "Q m-s", values: sim.ms, color: "#a78bfa" },
          { label: "Q edge", values: sim.edge, color: "#34d399" },
        ]}
      >
        {d.map((_, i) => (
          <rect key={i} x={labelW + i * slot} y={rowH + 6} width={slot} height={rowH} fill="transparent" style={{ cursor: "pointer" }} onClick={() => setD(d.map((v, j) => (j === i ? 1 - v : v)))} />
        ))}
      </Wave>
      <div className="mt-3 grid gap-3 text-[13px] leading-relaxed text-mute md:grid-cols-3">
        <div><span className="font-semibold text-logic">{t("D latch")}</span> — {t("transparent while CLK = 1: every wiggle of D passes straight through, and Q freezes when CLK falls.")}</div>
        <div><span className="font-semibold text-[#a78bfa]">{t("Master-slave")}</span> — {t("the master follows D while CLK = 1, the slave copies the master when CLK falls. Q changes only on the falling edge, showing D's last value before it.")}</div>
        <div><span className="font-semibold text-good">{t("Edge-triggered")}</span> — {t("samples D only at the rising edge; pulses between edges are ignored completely. Registers in a CPU are built from this kind.")}</div>
      </div>
    </Panel>
  );
}

/* ── 3. Asynchronous preset and clear ─────────────────── */

export function PresetClear() {
  const { t } = useLang();
  const [d, setD] = useState(1);
  const [pre, setPre] = useState(1); // active low
  const [clr, setClr] = useState(1);
  const [q, setQ] = useState(0);
  const both = !pre && !clr;
  const forced = !pre ? 1 : !clr ? 0 : null;
  const shown = both ? 1 : (forced ?? q);
  const change = (p: number, c: number) => {
    setPre(p);
    setClr(c);
    if (!p && c) setQ(1);
    if (!c && p) setQ(0);
  };
  const rows = [
    ["0", "1", "X", "1", t("preset — no clock needed")],
    ["1", "0", "X", "0", t("clear — no clock needed")],
    ["0", "0", "X", "1*", t("forbidden: Q = Q′ = 1")],
    ["1", "1", "↑", "D", t("normal clocked operation")],
  ];
  const cur = both ? 2 : !pre ? 0 : !clr ? 1 : 3;
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
      <Panel title={t("D flip-flop with asynchronous PRE′ and CLR′")} bodyClassName="overflow-x-auto">
        <div dir="ltr">
          <svg width={380} height={240} className="max-w-full">
            <rect x={150} y={50} width={130} height={140} rx={10} fill="#0d1427" stroke="#7482b0" strokeWidth={2.5} />
            <text x={215} y={110} fontSize={15} fontWeight={800} fill="#e8ecfb" textAnchor="middle">D · FF</text>
            <path d="M203 190 L215 178 L227 190" fill="none" stroke="#7482b0" strokeWidth={2} />
            <circle cx={215} cy={44} r={5} fill="#0d1427" stroke="#7482b0" strokeWidth={2} />
            <circle cx={215} cy={196} r={5} fill="#0d1427" stroke="#7482b0" strokeWidth={2} />
            <SvgSwitch x={40} cy={90} value={d} label="D" onToggle={() => setD(1 - d)} />
            <Wire pts={[[92, 90], [150, 90]]} on={!!d} />
            <SvgSwitch x={250} cy={16} value={pre} label="PRE′" onToggle={() => change(1 - pre, clr)} />
            <Wire pts={[[250, 16], [215, 16], [215, 39]]} on={!!pre} />
            <SvgSwitch x={250} cy={224} value={clr} label="CLR′" onToggle={() => change(pre, 1 - clr)} />
            <Wire pts={[[250, 224], [215, 224], [215, 201]]} on={!!clr} />
            <Wire pts={[[280, 100], [310, 100]]} on={!!shown} />
            <Lamp x={326} y={100} value={shown} label="Q" />
          </svg>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button variant="primary" color={O} onClick={() => forced === null && setQ(d)}>{t("CLK ↑ (pulse)")}</Button>
          {forced !== null && <span className="text-[13px] font-semibold text-[#fbbf24]">{t("PRE′ or CLR′ is active, so the clock is ignored.")}</span>}
        </div>
      </Panel>
      <Panel title={t("Function table")}>
        <table className="w-full text-center font-mono text-[14px]" dir="ltr">
          <thead>
            <tr className="text-[11px] text-dim"><th>PRE′</th><th>CLR′</th><th>CLK</th><th>Q</th><th className="text-start" /></tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={i} className={cn("border-t border-line/50", i === cur ? (i === 2 ? "bg-bad/15 text-bad" : "bg-[#fb923c]/15 text-ink") : "text-dim")}>
                <td className="py-1.5">{x[0]}</td><td>{x[1]}</td><td>{x[2]}</td><td className="font-bold">{x[3]}</td><td className="text-start font-sans text-[13px]">{x[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {t("Preset and clear reach the storage latch directly, bypassing the clocked input gates. They are active-low (the bubbles) and are used to force a known state at power-up or reset, before the first clock edge arrives.")}
        </p>
      </Panel>
    </div>
  );
}

/* ── 4. Setup and hold ─────────────────────────────────── */

export function SetupHold() {
  const { t, tf } = useLang();
  const [dt, setDt] = useState(-6); // D's transition time relative to the edge, in ns
  const [tsu, setTsu] = useState(3);
  const [th, setTh] = useState(2);
  const [tpd, setTpd] = useState(4);
  const [tcomb, setTcomb] = useState(10);
  const edge = 20;
  const T = 40;
  const ok = dt < -tsu || dt > th;
  const dVal = (i: number) => (i >= edge + dt ? 1 : 0);
  const sampled = dVal(edge);
  const q = Array.from({ length: T }, (_, i) => {
    if (i < edge + tpd) return 0;
    if (!ok && i < edge + tpd + 7) return null; // metastable: neither 0 nor 1 for a while
    return ok ? sampled : 1;
  });
  const fmax = 1000 / (tpd + tcomb + tsu);
  return (
    <Panel title={t("Setup and hold time")}>
      <div className="mb-3 grid gap-4 sm:grid-cols-3">
        <Slider label={t("D changes at (ns from the edge)")} value={dt} min={-10} max={10} onChange={setDt} color={O} />
        <Slider label="t_setup (ns)" value={tsu} min={1} max={6} onChange={setTsu} color={O} />
        <Slider label="t_hold (ns)" value={th} min={0} max={5} onChange={setTh} color={O} />
      </div>
      <Wave
        slot={14}
        labelW={50}
        marks={[edge]}
        shade={[{ from: edge - tsu, to: edge + th, color: ok ? "#fbbf24" : "#fb7185" }]}
        rows={[
          { label: "CLK", values: Array.from({ length: T }, (_, i) => (i >= edge && i < edge + 12 ? 1 : 0)), color: "#98a4cb" },
          { label: "D", values: Array.from({ length: T }, (_, i) => dVal(i)), color: "#fbbf24" },
          { label: "Q", values: q },
        ]}
      />
      <div className={cn("mt-3 rounded-lg px-3 py-2 text-[13px] font-semibold", ok ? "bg-good/10 text-good" : "bg-bad/10 text-bad")}>
        {ok
          ? dt < 0
            ? t("D settled before the window opened: the flip-flop captures the new value 1.")
            : t("D changed after the window closed: the flip-flop captured the old value 0, cleanly.")
          : t("D changed inside the setup/hold window: the flip-flop may go metastable — its output hovers between 0 and 1 for an unpredictable time before falling either way.")}
      </div>
      <div className="mt-4 rounded-xl border border-line bg-bg/40 p-3.5">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Fastest safe clock")}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label="t_pd,FF (ns)" value={tpd} min={1} max={10} onChange={setTpd} color={O} />
          <Slider label={t("Logic delay between flip-flops (ns)")} value={tcomb} min={0} max={40} onChange={setTcomb} color={O} />
        </div>
        <div className="mt-2 font-mono text-sm text-ink" dir="ltr">
          T ≥ t_pd + t_comb + t_setup = {tpd + tcomb + tsu} ns → f_max = {fmax.toFixed(1)} MHz
        </div>
        <p className="mt-1 text-[12px] text-dim">{tf("A signal leaving one flip-flop must cross the logic and arrive {s} ns before the next edge. The hold time instead limits how fast the path may be: new data must not arrive within {h} ns after the edge.", { s: tsu, h: th })}</p>
      </div>
    </Panel>
  );
}

/* ── 5. Flip-flop conversion ───────────────────────────── */

type FF = "SR" | "JK" | "D" | "T";
const INPUTS: Record<FF, string[]> = { SR: ["S", "R"], JK: ["J", "K"], D: ["D"], T: ["T"] };
/** next state of a target flip-flop for inputs ins and present state q (SR 11 = not allowed → null) */
const NEXT: Record<FF, (ins: number[], q: number) => number | null> = {
  SR: ([s, r], q) => (s && r ? null : s ? 1 : r ? 0 : q),
  JK: ([j, k], q) => (j ? (k ? 1 - q : 1) : k ? 0 : q),
  D: ([d]) => d,
  T: ([tt], q) => tt ^ q,
};
/** excitation: inputs the available flip-flop needs for q → q⁺ (null = don't care) */
const EXCITE: Record<FF, (q: number, n: number) => (number | null)[]> = {
  SR: (q, n) => (q === n ? (q ? [null, 0] : [0, null]) : n ? [1, 0] : [0, 1]),
  JK: (q, n) => (q ? [null, n ? 0 : 1] : [n, null]),
  D: (_q, n) => [n],
  T: (q, n) => [q ^ n],
};

export function Conversion() {
  const { t, tf } = useLang();
  const [have, setHave] = useState<FF>("D");
  const [want, setWant] = useState<FF>("JK");
  const tin = INPUTS[want];
  const n = tin.length + 1;
  const vars = [...tin, "Q"];
  const rows = Array.from({ length: 2 ** n }, (_, m) => {
    const ins = tin.map((_, i) => (m >> (n - 1 - i)) & 1);
    const q = m & 1;
    const next = NEXT[want](ins, q);
    return { m, ins, q, next, ex: next === null ? INPUTS[have].map(() => null) : EXCITE[have](q, next) };
  });
  const eqs = INPUTS[have].map((name, k) => {
    const ones = rows.filter((r) => r.ex[k] === 1).map((r) => r.m);
    const dcs = rows.filter((r) => r.ex[k] === null).map((r) => r.m);
    const cover = minimizeDc(n, ones, dcs);
    const rename = (s: string) => s.replace(/[A-C]/g, (c) => vars["ABC".indexOf(c)]);
    return `${name} = ${cover.length ? cover.map((c) => rename(termOf(c.bits))).join(" + ") : "0"}`;
  });
  const opts = (["SR", "JK", "D", "T"] as FF[]).map((v) => ({ value: v, label: `${v}` }));
  return (
    <Panel title={t("Flip-flop conversion table")}>
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[13px] text-mute">
        {t("Build a")} <Segmented value={want} onChange={setWant} color={O} options={opts} /> {t("from a")} <Segmented value={have} onChange={setHave} color={O} options={opts} />
      </div>
      {have === want ? (
        <p className="text-[13px] text-mute">{t("Pick two different types.")}</p>
      ) : (
        <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-[auto_1fr]">
          <table className="text-center font-mono text-[13px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim">
                {vars.map((v) => <th key={v} className="px-2">{v}</th>)}
                <th className="px-2">Q⁺</th>
                {INPUTS[have].map((v) => <th key={v} className="px-2 text-[#fb923c]">{v}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.m} className="border-t border-line/50 text-mute">
                  {r.ins.map((v, i) => <td key={i} className="px-2 py-1">{v}</td>)}
                  <td className="px-2">{r.q}</td>
                  <td className="px-2 text-ink">{r.next ?? "X"}</td>
                  {r.ex.map((v, i) => <td key={i} className="px-2 font-bold text-[#fb923c]">{v ?? "X"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <div className="space-y-1 font-mono text-lg font-semibold text-ink" dir="ltr">
              {eqs.map((e) => <div key={e}>{e}</div>)}
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-mute">
              {tf("Recipe: list every input combination of the {w} flip-flop with the present state Q, write the next state it demands, then look up in the {h} excitation table which {h} inputs produce that transition. Minimize each column (X = don't care) and the result is the logic to put in front of the {h} flip-flop.", { w: want, h: have })}
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}
