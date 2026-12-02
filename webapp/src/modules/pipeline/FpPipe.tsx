import { useState } from "react";
import { Panel, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { fpAdd, fpText, type Fp } from "../../lib/pipe-ext";
import { SpaceTime } from "./SpaceTime";

const G = "#34d399";
const SEG = ["Compare exponents", "Align mantissas", "Add mantissas", "Normalize"];

export function FpPipe() {
  const { t, tf } = useLang();
  const [x, setX] = useState<Fp>({ m: 0.9504, e: 3 });
  const [y, setY] = useState<Fp>({ m: 0.82, e: 2 });
  const [d, setD] = useState([60, 70, 100, 80]);
  const [tr, setTr] = useState(10);
  const s = fpAdd(x, y);
  const tp = Math.max(...d) + tr;
  const tn = d.reduce((a, b) => a + b, 0) + tr;
  const out = [
    `${s.big.e} − ${s.big.e - s.diff} = ${s.diff}`,
    fpText(s.aligned),
    fpText(s.sum),
    fpText(s.norm),
  ];
  const fpIn = (v: Fp, set: (f: Fp) => void, name: string) => (
    <div className="flex items-center gap-1.5 font-mono text-sm" dir="ltr">
      <span className="w-5 font-bold text-pipe">{name}</span>
      <input type="number" step="0.0001" value={v.m} onChange={(e) => set({ ...v, m: Number(e.target.value) || 0 })} className="w-24 rounded-md border border-line bg-bg/70 px-2 py-1 text-ink outline-none" aria-label={`${name} mantissa`} />
      <span className="text-dim">× 10^</span>
      <input type="number" value={v.e} onChange={(e) => set({ ...v, e: Math.round(Number(e.target.value) || 0) })} className="w-14 rounded-md border border-line bg-bg/70 px-2 py-1 text-ink outline-none" aria-label={`${name} exponent`} />
    </div>
  );
  const rows = Array.from({ length: 6 }, (_, i) => ({ label: `X${i + 1}+Y${i + 1}`, start: i, cells: ["1", "2", "3", "4"] }));

  return (
    <div className="space-y-5">
      <Panel title={t("One addition, segment by segment")} bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-4">
          {fpIn(x, setX, "X")}
          {fpIn(y, setY, "Y")}
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {SEG.map((name, i) => (
            <div key={name} className="rounded-xl border border-line bg-bg/40 p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-dim">{tf("Segment {n}", { n: i + 1 })}</div>
              <div className="text-xs font-bold text-pipe">{t(name)}</div>
              <div className="mt-1 font-mono text-[13px] text-ink" dir="ltr">{out[i]}</div>
            </div>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {t("The larger exponent wins; the other mantissa shifts right by the difference, the mantissas are added, and the result is shifted until its first digit is non-zero (here a carry out moves it right by one and bumps the exponent).")}
        </p>
      </Panel>
      <Panel title={t("Segment delays and the pipeline clock")} bodyClassName="grid items-start grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-2.5">
          {d.map((v, i) => (
            <Slider key={i} label={<>t{i + 1} · {t(SEG[i])} (ns)</>} value={v} min={10} max={150} step={5} onChange={(nv) => setD(d.map((o, j) => (j === i ? nv : o)))} color={G} />
          ))}
          <Slider label={<>{t("tr: interface register delay")} (ns)</>} value={tr} min={0} max={30} onChange={setTr} color={G} />
        </div>
        <div className="space-y-3">
          <SpaceTime rows={rows} colorOf={(c) => ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399"][Number(c) - 1]} />
          <div className="grid grid-cols-3 gap-2">
            <Stat label="tp" value={<span dir="ltr">{`${tp} ns`}</span>} color={G} sub={t("slowest segment + tr")} />
            <Stat label="tn" value={<span dir="ltr">{`${tn} ns`}</span>} sub={t("all segments + tr")} />
            <Stat label={t("Speedup")} value={<span dir="ltr">{`${(tn / tp).toFixed(2)}×`}</span>} color={G} sub={t("for a long stream of additions")} />
          </div>
          <p className="text-xs leading-relaxed text-mute">
            {t("The clock must fit the slowest segment plus the latch between segments, so unequal segments waste time: four segments give less than 4× unless they are balanced.")}
          </p>
        </div>
      </Panel>
    </div>
  );
}
