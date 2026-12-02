import { useState } from "react";
import { Panel, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { amdahl } from "../../lib/pipe-ext";

const G = "#34d399";
const CURVES = [0.5, 0.75, 0.9, 0.95];
const NS = [1, 2, 4, 8, 16, 32, 64, 128, 256];

function Chart({ f }: { f: number }) {
  const { ts } = useLang();
  const W = 420, H = 200, L = 34, B = 24;
  const x = (n: number) => L + (Math.log2(n) / 8) * (W - L - 10);
  const y = (s: number) => H - B - (s / 20) * (H - B - 8);
  const path = (ff: number) => NS.map((n, i) => `${i ? "L" : "M"}${x(n).toFixed(1)},${y(amdahl(ff, n)).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: "ltr" }} role="img" aria-label={ts("Speedup against number of processors")}>
      {[0, 5, 10, 15, 20].map((s) => (
        <g key={s}>
          <line x1={L} x2={W - 10} y1={y(s)} y2={y(s)} stroke="#223052" />
          <text x={L - 6} y={y(s) + 3} textAnchor="end" fontSize={9} fill="#62709b">{s}×</text>
        </g>
      ))}
      {NS.map((n) => <text key={n} x={x(n)} y={H - 8} textAnchor="middle" fontSize={9} fill="#62709b">{n}</text>)}
      {CURVES.map((c) => (
        <g key={c}>
          <path d={path(c)} fill="none" stroke="#62709b" strokeWidth={1} strokeDasharray="3 3" />
          <text x={W - 12} y={y(amdahl(c, 256)) - 3} textAnchor="end" fontSize={9} fill="#62709b">f={c}</text>
        </g>
      ))}
      <path d={path(f)} fill="none" stroke={G} strokeWidth={2.5} />
      {f < 1 && 1 / (1 - f) <= 20 && <line x1={L} x2={W - 10} y1={y(1 / (1 - f))} y2={y(1 / (1 - f))} stroke={G} strokeDasharray="6 4" opacity={0.5} />}
    </svg>
  );
}

export function Amdahl() {
  const { t, tf } = useLang();
  const [f, setF] = useState(0.9);
  const [s, setS] = useState(16);
  const [ic, setIc] = useState(2); // millions of instructions
  const [cpi, setCpi] = useState(1.5);
  const [ghz, setGhz] = useState(2);
  const sp = amdahl(f, s);
  const cpuMs = (ic * 1e6 * cpi) / (ghz * 1e9) * 1e3;
  return (
    <div className="space-y-5">
      <Panel title={t("Amdahl's law")} bodyClassName="grid items-start grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-3">
          <Slider label={t("f: fraction that can be sped up")} value={f} min={0} max={1} step={0.01} onChange={setF} color={G} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label={t("s: speedup of that part (or processors)")} value={s} min={1} max={256} onChange={setS} color={G} format={(v) => `${v}×`} />
          <div className="rounded-xl border border-pipe/30 bg-pipe/[0.06] p-3 font-mono text-sm text-ink" dir="ltr">
            S = 1 / ((1 − f) + f / s) = <b className="text-pipe">{sp.toFixed(2)}</b>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t("Speedup")} value={<span dir="ltr">{`${sp.toFixed(2)}×`}</span>} color={G} />
            <Stat label={t("Limit (s → ∞)")} value={<span dir="ltr">{f < 1 ? `${(1 / (1 - f)).toFixed(1)}×` : "∞"}</span>} sub="1 / (1 − f)" />
          </div>
        </div>
        <div>
          <Chart f={f} />
          <p className="mt-2 text-xs leading-relaxed text-mute">
            {tf("The part that cannot be sped up, {p}% here, sets a ceiling no number of processors can break. Doubling processors helps a lot at first and then hardly at all.", { p: Math.round((1 - f) * 100) })}
          </p>
        </div>
      </Panel>
      <Panel title={t("The CPU performance equation")} bodyClassName="grid items-start grid-cols-1 gap-5 md:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-3">
          <Slider label={t("Instruction count (millions)")} value={ic} min={1} max={100} onChange={setIc} color={G} />
          <Slider label="CPI" value={cpi} min={0.5} max={6} step={0.1} onChange={setCpi} color={G} format={(v) => v.toFixed(1)} />
          <Slider label={t("Clock (GHz)")} value={ghz} min={0.5} max={5} step={0.1} onChange={setGhz} color={G} format={(v) => v.toFixed(1)} />
        </div>
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-bg/50 p-3 font-mono text-sm text-ink" dir="ltr">
            CPU time = IC × CPI × T = {ic}·10⁶ × {cpi.toFixed(1)} / {ghz.toFixed(1)} GHz = <b className="text-pipe">{cpuMs.toFixed(2)} ms</b>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t("CPU time")} value={<span dir="ltr">{`${cpuMs.toFixed(2)} ms`}</span>} color={G} />
            <Stat label="MIPS" value={((ghz * 1e3) / cpi).toFixed(0)} sub={t("clock rate / (CPI × 10⁶)")} />
          </div>
          <p className="text-xs leading-relaxed text-mute">
            {t("Three knobs, and they pull against each other: a RISC needs more instructions but lowers CPI; a deeper pipeline raises the clock but stalls raise CPI. Only the product decides which machine is faster, which is why MIPS alone can mislead.")}
          </p>
        </div>
      </Panel>
    </div>
  );
}
