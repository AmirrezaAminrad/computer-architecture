import { useMemo, useState } from "react";
import { Callout, Panel, Segmented, Slider, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { termOf } from "../../lib/qm";
import { hazardFree, simulateSop } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";
import { Wave } from "./Wave";

const O = "#fb923c";

/* ── Three-state buffers on a shared bus ───────────────── */

export function TriStateBus() {
  const { t } = useLang();
  const [data, setData] = useState([1, 0, 1, 1]);
  const [en, setEn] = useState([0, 1, 0, 0]);
  const [useDec, setUseDec] = useState(true);
  const [sel, setSel] = useState(1);
  const enables = useDec ? [0, 1, 2, 3].map((i) => (i === sel ? 1 : 0)) : en;
  const drivers = enables.flatMap((e, i) => (e ? [i] : []));
  const values = new Set(drivers.map((i) => data[i]));
  const bus: "Z" | "X" | number = drivers.length === 0 ? "Z" : values.size > 1 ? "X" : data[drivers[0]];
  const name = ["A", "B", "C", "D"];
  return (
    <Panel title={t("Three-state buffers driving one bus")}>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Switch on={useDec} onChange={setUseDec} label={t("Enables from a 2×4 decoder")} color={O} />
        {useDec && (
          <Segmented value={sel} onChange={setSel} color={O} options={[0, 1, 2, 3].map((i) => ({ value: i, label: `S₁S₀ = ${(i >> 1) & 1}${i & 1}` }))} />
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-4" dir="ltr">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cn("rounded-xl border p-3 text-center", enables[i] ? "border-[#fb923c]/70 bg-[#fb923c]/10" : "border-line bg-bg/40")}>
            <div className="font-mono text-xs text-dim">{name[i]}</div>
            <button type="button" onClick={() => setData(data.map((v, k) => (k === i ? 1 - v : v)))} className="my-1 font-mono text-2xl font-bold text-ink">{data[i]}</button>
            <button
              type="button"
              disabled={useDec}
              onClick={() => setEn(en.map((v, k) => (k === i ? 1 - v : v)))}
              className={cn("block w-full rounded-md border px-2 py-1 font-mono text-[11px]", enables[i] ? "border-[#fb923c] text-[#fb923c]" : "border-line text-dim", useDec && "cursor-default")}
            >
              C = {enables[i]} → {enables[i] ? data[i] : "Z"}
            </button>
          </div>
        ))}
      </div>
      <div className={cn("mt-3 rounded-xl border px-4 py-3 font-mono text-lg font-bold", bus === "X" ? "border-bad/60 bg-bad/10 text-bad" : bus === "Z" ? "border-line bg-bg/40 text-dim" : "border-logic/60 bg-logic/10 text-logic")} dir="ltr">
        BUS = {bus}
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-mute">
        {bus === "X"
          ? t("Two enabled buffers drive opposite values: one pulls the wire up while the other pulls it down. The level is undefined and a large current flows — real chips can overheat. Never enable more than one driver.")
          : bus === "Z"
            ? t("No buffer is enabled, so every output is high impedance — electrically disconnected. The bus floats at no defined level.")
            : t("Exactly one buffer is enabled; the others are in the high-impedance state and behave like open switches, so its value owns the bus. A decoder guarantees this by enabling exactly one buffer.")}
      </p>
      {!useDec && <p className="mt-1 text-[12px] text-dim">{t("Click the C buttons to enable buffers by hand — try enabling two with different data.")}</p>}
    </Panel>
  );
}

/* ── Propagation delay and the static-1 hazard ─────────── */

const GRAY = [0, 1, 3, 2];
const VARS = ["A", "B", "C"];

export function Hazard() {
  const { t, tf } = useLang();
  const [ones, setOnes] = useState<number[]>([1, 3, 6, 7]);
  const [pick, setPick] = useState(0);
  const [fix, setFix] = useState(false);
  const [dNot, setDNot] = useState(3);
  const { cover, pairs, extra } = useMemo(() => hazardFree(3, ones), [ones]);
  const pair = pairs[Math.min(pick, pairs.length - 1)];
  const terms = fix ? [...cover, ...extra] : cover;
  const T = 26;
  const t0 = 5;
  const sim = useMemo(() => {
    if (!pair) return null;
    const v = 2 - Math.log2(pair[0] ^ pair[1]); // index of the changing variable, A first
    const from = pair[1]; // start at the cell where v = 1, then let v fall
    return { v, from, ...simulateSop(3, terms.map((x) => x.bits), from, v, t0, T, { not: dNot, and: 2, or: 2 }) };
  }, [pair, terms, dNot]);
  const glitch = sim ? sim.f.flatMap((x, i) => (x ? [] : [i])) : [];
  const toggle = (m: number) => {
    setOnes(ones.includes(m) ? ones.filter((x) => x !== m) : [...ones, m].sort((a, b) => a - b));
    setPick(0);
  };
  const inPair = (m: number) => !!pair && pair.includes(m);
  return (
    <Panel title={t("Static-1 hazard: a glitch from unequal delays")}>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
        <div className="space-y-3">
          <table className="font-mono text-[13px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim">
                <th className="pe-2 text-end">A\BC</th>
                {GRAY.map((g) => <th key={g} className="px-1">{(g >> 1) & 1}{g & 1}</th>)}
              </tr>
            </thead>
            <tbody>
              {[0, 1].map((a) => (
                <tr key={a}>
                  <td className="pe-2 text-end text-dim">{a}</td>
                  {GRAY.map((g) => {
                    const m = a * 4 + g;
                    const on = ones.includes(m);
                    return (
                      <td key={g} className="p-0.5">
                        <button type="button" onClick={() => toggle(m)} className={cn("h-11 w-11 rounded-lg border text-lg font-bold", on ? "border-[#fb923c] bg-[#fb923c]/15 text-[#fb923c]" : "border-line bg-raised text-dim", inPair(m) && "ring-2 ring-bad")}>
                          {on ? 1 : 0}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="font-mono text-[14px] text-ink" dir="ltr">
            F = {cover.map((x) => termOf(x.bits)).join(" + ") || "0"}
            {fix && extra.length > 0 && <span className="text-good"> + {extra.map((x) => termOf(x.bits)).join(" + ")}</span>}
          </div>
          {pairs.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-mute">
              {t("Hazard between cells:")}
              {pairs.map((p, i) => (
                <button key={i} type="button" onClick={() => setPick(i)} className={cn("rounded-md border px-2 py-0.5 font-mono", i === pick ? "border-bad text-bad" : "border-line text-dim")}>
                  m{p[0]}–m{p[1]}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[13px] font-semibold text-good">{t("Every pair of adjacent 1s shares a product term — this cover is hazard-free.")}</div>
          )}
          <Switch on={fix} onChange={setFix} label={t("Add the consensus term")} color="#34d399" />
          <Slider label={t("Inverter delay (gate delays)")} value={dNot} min={0} max={6} onChange={setDNot} color={O} />
        </div>
        <div>
          {sim ? (
            <>
              <Wave
                slot={14}
                labelW={60}
                marks={[t0]}
                shade={glitch.length ? [{ from: glitch[0], to: glitch[glitch.length - 1] + 1, color: "#fb7185" }] : []}
                rows={[
                  { label: VARS[sim.v], values: sim.input, color: "#fbbf24" },
                  { label: VARS[sim.v] + "′", values: sim.inv, color: "#98a4cb" },
                  ...terms.map((x, i) => ({ label: termOf(x.bits), values: sim.and[i], color: i >= cover.length ? "#34d399" : "#a78bfa" })),
                  { label: "F", values: sim.f },
                ]}
              />
              <p className={cn("mt-2 text-[13px] font-semibold", glitch.length ? "text-bad" : "text-good")}>
                {glitch.length
                  ? tf("F should stay 1, but drops to 0 for {w} gate delays.", { w: glitch.length })
                  : t("F stays at 1 throughout the change.")}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-mute">
                {tf("{v} falls while the other inputs hold. One product term needs {v}, the other needs {v}′, and {v}′ arrives late through the inverter — for a moment neither term is 1. On the K-map the two cells are adjacent but sit in different loops. The consensus term covers both cells and does not depend on {v}, so it holds F at 1 across the change. It is logically redundant, which is exactly why minimization drops it.", { v: VARS[sim.v] })}
              </p>
            </>
          ) : (
            <p className="text-[13px] text-mute">{t("Click K-map cells to make a function with two adjacent groups — for example the default A′C + AB.")}</p>
          )}
        </div>
      </div>
    </Panel>
  );
}

export function HazardsSection() {
  const { t } = useLang();
  const [tab, setTab] = useState<"tri" | "hz">("tri");
  return (
    <div className="space-y-5">
      <Segmented value={tab} onChange={setTab} color={O} options={[{ value: "tri", label: t("Three-state buffers") }, { value: "hz", label: t("Delay & hazards") }]} />
      {tab === "tri" ? <TriStateBus /> : <Hazard />}
      <Callout title={t("Gates are not instant")} tone="warn">
        {t("Every gate needs a few nanoseconds — its propagation delay — before its output reflects its inputs. Different paths through a circuit have different delays, so outputs can briefly show wrong values while signals catch up. In a clocked circuit the flip-flops only sample after things settle; in asynchronous logic those glitches can do real damage.")}
      </Callout>
    </div>
  );
}
