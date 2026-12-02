import { useState } from "react";
import { Panel, Slider, Stat, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { pipeSpeedup } from "../../lib/pipe-ext";
import { SpaceTime } from "./SpaceTime";

const G = "#34d399";

export function Speedup() {
  const { t, tf } = useLang();
  const [k, setK] = useState(4);
  const [n, setN] = useState(6);
  const [tp, setTp] = useState(20);
  const [same, setSame] = useState(true); // tn = k·tp: same total work per task
  const [tnFree, setTn] = useState(100);
  const tn = same ? k * tp : tnFree;
  const pipe = (k + n - 1) * tp;
  const flat = n * tn;
  const S = flat / pipe;
  const shown = Math.min(n, 10);
  const rows = Array.from({ length: shown }, (_, i) => ({ label: `T${i + 1}`, start: i, cells: Array.from({ length: k }, (_, s) => `S${s + 1}`) }));

  return (
    <Panel title={t("Speedup of a k-segment pipeline")} bodyClassName="grid items-start grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div className="space-y-3">
        <Slider label={t("k: segments")} value={k} min={2} max={8} onChange={setK} color={G} />
        <Slider label={t("n: tasks")} value={n} min={1} max={100} onChange={setN} color={G} />
        <Slider label={t("tp: pipeline clock (ns)")} value={tp} min={5} max={50} onChange={setTp} color={G} />
        <Switch on={same} onChange={setSame} label={t("tn = k · tp")} hint={t("a non-pipelined unit takes as long as all segments together")} color={G} />
        {!same && <Slider label={t("tn: time per task without the pipeline (ns)")} value={tnFree} min={10} max={400} onChange={setTn} color={G} />}
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border border-pipe/30 bg-pipe/[0.06] p-3 font-mono text-sm text-ink" dir="ltr">
          <div>S = n·tn / ((k + n − 1)·tp) = {n}·{tn} / ({k + n - 1}·{tp}) = <b className="text-pipe">{S.toFixed(2)}</b></div>
          {same && <div className="text-mute">tn = k·tp ⇒ S = nk / (k + n − 1) = {pipeSpeedup(k, n).toFixed(2)} → k = {k} <bdi>({t("as n grows")})</bdi></div>}
        </div>
        <SpaceTime rows={rows} />
        {n > shown && <p className="text-[11px] text-dim">{tf("Showing the first {a} of {n} tasks.", { a: shown, n })}</p>}
        <div className="grid grid-cols-3 gap-2">
          <Stat label={t("Pipelined")} value={<span dir="ltr">{`${pipe} ns`}</span>} color={G} sub={tf("(k + n − 1) = {c} clocks", { c: k + n - 1 })} />
          <Stat label={t("Non-pipelined")} value={<span dir="ltr">{`${flat} ns`}</span>} sub={`n · tn`} />
          <Stat label={t("Speedup")} value={<span dir="ltr">{`${S.toFixed(2)}×`}</span>} color={G} sub={tf("limit tn / tp = {v}", { v: (tn / tp).toFixed(2) })} />
        </div>
        <p className="text-xs leading-relaxed text-mute">
          {t("The first task needs k clocks to fill the pipe; after that one task leaves every clock. So the fill cost matters for short runs and fades for long ones, and the speedup can never pass tn / tp.")}
        </p>
      </div>
    </Panel>
  );
}
