import { useState } from "react";
import { Panel, Segmented, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { diskAccess } from "../../lib/memperf";

const PARTS = [
  { k: "seek", c: "#fb923c", label: "seek" },
  { k: "rotation", c: "#a78bfa", label: "rotational latency" },
  { k: "transfer", c: "#34d399", label: "transfer" },
  { k: "overhead", c: "#62709b", label: "controller" },
] as const;
const ms = (v: number) => (v < 0.1 ? v.toFixed(3) : v.toFixed(2));

export function DiskTime() {
  const { t, ts, tf } = useLang();
  const [seek, setSeek] = useState(8);
  const [rpm, setRpm] = useState(7200);
  const [spt, setSpt] = useState(400);
  const [sectors, setSectors] = useState(8);
  const [ovh, setOvh] = useState(0.2);
  const SECTOR = 512;
  const d = diskAccess({ seekMs: seek, rpm, bytes: sectors * SECTOR, trackBytes: spt * SECTOR, overheadMs: ovh });
  const peakMBs = (spt * SECTOR) / (d.revMs / 1000) / 1e6;
  const effMBs = (sectors * SECTOR) / (d.total / 1000) / 1e6;

  return (
    <Panel title={t("Disk access time")} right={<Segmented value={rpm} onChange={setRpm} color="#fbbf24" options={[5400, 7200, 10000, 15000].map((v) => ({ value: v, label: `${v} rpm` }))} />} bodyClassName="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Slider label={t("average seek")} value={seek} min={1} max={15} step={0.5} onChange={setSeek} format={(v) => `${v} ms`} color="#fbbf24" />
        <Slider label={t("sectors per track")} value={spt} min={50} max={1000} step={50} onChange={setSpt} color="#fbbf24" />
        <Slider label={t("sectors to read")} value={sectors} min={1} max={256} onChange={setSectors} format={(v) => `${v} × 512 B`} color="#fbbf24" />
        <Slider label={t("controller overhead")} value={ovh} min={0} max={2} step={0.1} onChange={setOvh} format={(v) => `${v} ms`} color="#fbbf24" />
      </div>
      <div dir="ltr" className="flex h-8 overflow-hidden rounded-lg">
        {PARTS.map((p) => (
          <div key={p.k} className="flex items-center justify-center overflow-hidden font-mono text-[10px] font-bold text-bg transition-all duration-300" style={{ width: `${(d[p.k] / d.total) * 100}%`, background: p.c }} title={`${ts(p.label)}: ${ms(d[p.k])} ms`}>
            {d[p.k] / d.total > 0.08 ? `${ms(d[p.k])}` : ""}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
        {PARTS.map((p) => (
          <span key={p.k}>
            <span className="me-1 inline-block h-2 w-2 rounded-full" style={{ background: p.c }} />
            {t(p.label)} <b className="font-mono text-ink">{ms(d[p.k])} ms</b>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label={t("access time")} value={`${ms(d.total)} ms`} color="#fbbf24" />
        <Stat label={t("peak transfer rate")} value={`${peakMBs.toFixed(1)} MB/s`} sub={t("one track per revolution")} />
        <Stat label={t("effective rate")} value={`${effMBs.toFixed(2)} MB/s`} sub={t("for this request size")} color={effMBs < peakMBs / 4 ? "#fb7185" : "#34d399"} />
      </div>
      <div dir="ltr" className="rounded-lg border border-line bg-bg/60 px-3 py-2 text-start font-mono text-[12px] leading-relaxed text-mute">
        <div>1 rev = 60000 / {rpm} = {ms(d.revMs)} ms → avg rotation = ½ rev = {ms(d.rotation)} ms</div>
        <div>transfer = {sectors}/{spt} rev × {ms(d.revMs)} ms = {ms(d.transfer)} ms</div>
        <div>T = {seek} + {ms(d.rotation)} + {ms(d.transfer)} + {ovh} = {ms(d.total)} ms</div>
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {tf("Moving the arm and waiting for the sector dominate small reads: here {p}% of the time is mechanical. That is why disks read whole blocks, file systems keep files contiguous, and the CPU hands the transfer to DMA.", {
          p: Math.round(((d.seek + d.rotation) / d.total) * 100),
        })}
      </p>
    </Panel>
  );
}
