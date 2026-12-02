import { useState, type ReactNode } from "react";
import { Panel, Segmented, Slider, Stat, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { avgLevels, avgWithWrites, cpiWithStalls } from "../../lib/memperf";

const C = "#fbbf24";
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();

function Formula({ children }: { children: ReactNode }) {
  return (
    <div dir="ltr" className="overflow-x-auto rounded-lg border border-line bg-bg/60 px-3 py-2 text-start font-mono text-[12px] leading-relaxed text-mute">
      {children}
    </div>
  );
}

function Bar({ label, value, max, color, note }: { label: ReactNode; value: number; max: number; color: string; note?: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(7rem,auto)_1fr_auto] items-center gap-2 text-xs">
      <span className="text-mute">{label}</span>
      <div className="h-3 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      </div>
      <span className="font-mono text-ink">
        {f2(value)} {note}
      </span>
    </div>
  );
}

function Reads() {
  const { t } = useLang();
  const [h1, setH1] = useState(0.9);
  const [t1, setT1] = useState(2);
  const [l2, setL2] = useState(false);
  const [h2, setH2] = useState(0.8);
  const [t2, setT2] = useState(10);
  const [tm, setTm] = useState(80);
  const levels = l2 ? [{ t: t1, h: h1 }, { t: t2, h: h2 }, { t: tm, h: 1 }] : [{ t: t1, h: h1 }, { t: tm, h: 1 }];
  const sim = avgLevels(levels, false);
  const hier = avgLevels(levels, true);
  const m1 = f2(1 - h1);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label={t("L1 hit ratio h₁")} value={h1} min={0.5} max={1} step={0.01} onChange={setH1} format={f2} color={C} />
        <Slider label={t("L1 time")} value={t1} min={1} max={10} onChange={setT1} format={(v) => `${v} ns`} color={C} />
        <Slider label={t("Main memory time")} value={tm} min={20} max={200} step={5} onChange={setTm} format={(v) => `${v} ns`} color={C} />
      </div>
      <Switch on={l2} onChange={setL2} color={C} label={t("Add an L2 cache")} hint={t("h₂ is the local hit ratio: the share of L1 misses that L2 catches.")} />
      {l2 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label={t("L2 hit ratio h₂")} value={h2} min={0} max={1} step={0.01} onChange={setH2} format={f2} color={C} />
          <Slider label={t("L2 time")} value={t2} min={3} max={40} onChange={setT2} format={(v) => `${v} ns`} color={C} />
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Stat label={t("Simultaneous access")} value={`${f2(sim)} ns`} sub={t("all levels are probed at once; a miss costs only the lower level")} color={C} />
          <Formula>
            {l2
              ? `T = h₁·t₁ + (1−h₁)·h₂·t₂ + (1−h₁)(1−h₂)·tm = ${f2(h1)}·${t1} + ${m1}·${f2(h2)}·${t2} + ${m1}·${f2(1 - h2)}·${tm}`
              : `T = h·tc + (1−h)·tm = ${f2(h1)}·${t1} + ${m1}·${tm}`}
          </Formula>
        </div>
        <div className="space-y-2">
          <Stat label={t("Hierarchical access")} value={`${f2(hier)} ns`} sub={t("the next level is tried only after a miss, so a miss pays both")} color="#fb923c" />
          <Formula>
            {l2 ? `T = t₁ + (1−h₁)·(t₂ + (1−h₂)·tm) = ${t1} + ${m1}·(${t2} + ${f2(1 - h2)}·${tm})` : `T = tc + (1−h)·tm = ${t1} + ${m1}·${tm}`}
          </Formula>
        </div>
      </div>
      <p className="text-xs text-dim">
        {t("Speed-up over memory alone")}: <b className="font-mono text-ink">{f2(tm / hier)}×</b> · {t("efficiency")} tc/T: <b className="font-mono text-ink">{f2((t1 / hier) * 100)} %</b>
      </p>
    </div>
  );
}

function Writes() {
  const { t } = useLang();
  const [h, setH] = useState(0.95);
  const [w, setW] = useState(0.25);
  const [d, setD] = useState(0.4);
  const [tc, setTc] = useState(2);
  const [tm, setTm] = useState(60);
  const [words, setWords] = useState(4);
  const tb = tm * words; // one word after another, no interleaving
  const p = { h, tc, tm, tb, w, d };
  const rows = [
    { k: "wt-alloc" as const, label: t("write-through + allocate"), c: "#fb923c" },
    { k: "wt-noalloc" as const, label: t("write-through, no allocate"), c: "#f472b6" },
    { k: "wb" as const, label: t("write-back"), c: C },
  ].map((r) => ({ ...r, v: avgWithWrites(p, r.k) }));
  const max = Math.max(...rows.map((r) => r.v));
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label={t("Hit ratio h")} value={h} min={0.5} max={1} step={0.01} onChange={setH} format={f2} color={C} />
        <Slider label={t("Writes w")} value={w} min={0} max={0.6} step={0.01} onChange={setW} format={(v) => `${Math.round(v * 100)} %`} color={C} />
        <Slider label={t("Dirty on eviction")} value={d} min={0} max={1} step={0.05} onChange={setD} format={(v) => `${Math.round(v * 100)} %`} color={C} />
        <Slider label={t("Cache time tc")} value={tc} min={1} max={10} onChange={setTc} format={(v) => `${v} ns`} color={C} />
        <Slider label={t("Memory word tm")} value={tm} min={20} max={150} step={5} onChange={setTm} format={(v) => `${v} ns`} color={C} />
        <Slider label={t("Words per block")} value={words} min={1} max={8} onChange={setWords} format={(v) => `${v} → tb = ${v * tm} ns`} color={C} />
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <Bar key={r.k} label={r.label} value={r.v} max={max} color={r.c} note="ns" />
        ))}
      </div>
      <Formula>
        <div>WT + allocate:   T = tc + (1−h)·tb + w·(tm − tc)</div>
        <div>WT, no allocate: T = tc + (1−w)(1−h)·tb + w·(tm − tc)</div>
        <div>write-back:      T = tc + (1−h)·tb + d·(1−h)·tb</div>
      </Formula>
      <p className="text-xs leading-relaxed text-dim">
        {t("Reads are hierarchical. A write-through store goes to the cache and memory in parallel, so it costs tm instead of tc. Write-back pays nothing per store, but a dirty victim costs a second block transfer.")}
      </p>
    </div>
  );
}

function Cpi() {
  const { t } = useLang();
  const [base, setBase] = useState(1);
  const [mhz, setMhz] = useState(500);
  const [memNs, setMemNs] = useState(200);
  const [l1m, setL1m] = useState(5);
  const [l2ns, setL2ns] = useState(20);
  const [l2m, setL2m] = useState(2);
  const cyc = 1000 / mhz;
  const memPen = Math.round(memNs / cyc);
  const l2Pen = Math.round(l2ns / cyc);
  const noL2 = cpiWithStalls(base, [{ missPerInstr: l1m / 100, penalty: memPen }]);
  const withL2 = cpiWithStalls(base, [{ missPerInstr: l1m / 100, penalty: l2Pen }, { missPerInstr: Math.min(l2m, l1m) / 100, penalty: memPen }]);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label={t("Base CPI (all hits)")} value={base} min={1} max={3} step={0.1} onChange={setBase} format={f2} color={C} />
        <Slider label={t("Clock")} value={mhz} min={100} max={4000} step={100} onChange={setMhz} format={(v) => `${v} MHz`} color={C} />
        <Slider label={t("Main memory time")} value={memNs} min={20} max={300} step={10} onChange={setMemNs} format={(v) => `${v} ns`} color={C} />
        <Slider label={t("L1 misses per instruction")} value={l1m} min={0} max={20} step={0.5} onChange={setL1m} format={(v) => `${v} %`} color={C} />
        <Slider label={t("L2 time")} value={l2ns} min={2} max={60} onChange={setL2ns} format={(v) => `${v} ns`} color={C} />
        <Slider label={t("Misses that reach memory")} value={l2m} min={0} max={20} step={0.5} onChange={setL2m} format={(v) => `${Math.min(v, l1m)} %`} color={C} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label={t("CPI, L1 only")} value={f2(noL2)} sub={`${t("miss penalty")} ${memPen} ${t("cycles")}`} color="#fb7185" />
        <Stat label={t("CPI with L2")} value={f2(withL2)} sub={`${t("L2 penalty")} ${l2Pen} ${t("cycles")}`} color={C} />
        <Stat label={t("Speed-up from L2")} value={`${f2(noL2 / withL2)}×`} sub={`${t("perfect cache")}: ${f2(noL2 / base)}×`} color="#34d399" />
      </div>
      <Formula>
        <div>cycle = 1000 / {mhz} MHz = {f2(cyc)} ns → memory = {memPen} cycles, L2 = {l2Pen} cycles</div>
        <div>CPI(L1) = {base} + {l1m / 100}·{memPen} = {f2(noL2)}</div>
        <div>CPI(L1+L2) = {base} + {l1m / 100}·{l2Pen} + {Math.min(l2m, l1m) / 100}·{memPen} = {f2(withL2)}</div>
      </Formula>
    </div>
  );
}

export function CachePerf() {
  const { t } = useLang();
  const [tab, setTab] = useState<"read" | "write" | "cpi">("read");
  return (
    <Panel
      title={t("Cache performance calculator")}
      right={
        <Segmented
          value={tab}
          onChange={setTab}
          color={C}
          options={[
            { value: "read", label: t("Access time") },
            { value: "write", label: t("Write policies") },
            { value: "cpi", label: t("CPI & levels") },
          ]}
        />
      }
    >
      {tab === "read" ? <Reads /> : tab === "write" ? <Writes /> : <Cpi />}
    </Panel>
  );
}
