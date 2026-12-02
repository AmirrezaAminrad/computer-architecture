import { useState } from "react";
import { Panel, Segmented, Slider } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { timeline, type Cell, type Mode } from "../../lib/iomodes";
import { cn } from "../../utils/cn";

const CELL_C: Record<Cell, string> = { work: "#34d399", io: "#fbbf24", stall: "#fb7185" };
const MODES: { id: Mode; label: string; text: string }[] = [
  { id: "programmed", label: "Programmed I/O", text: "The CPU loops on the status flag and moves every word itself. Simple, but it can do nothing else while the device is slow." },
  { id: "interrupt", label: "Interrupt-initiated", text: "The CPU keeps running its program; the interface interrupts when a word is ready, and a short service routine moves it." },
  { id: "steal", label: "DMA · cycle stealing", text: "After the CPU programs the DMA controller, the controller borrows the bus for one memory cycle per word. One interrupt at the end." },
  { id: "burst", label: "DMA · burst", text: "The controller keeps the bus for the whole block, back to back. The CPU is locked off the bus for that stretch but loses no more cycles in total." },
];
const BASE = 0x4000; // start address programmed into the DMA controller

export function TransferModes() {
  const { t, ts, tf } = useLang();
  const [words, setWords] = useState(6);
  const [period, setPeriod] = useState(6);
  const [isr, setIsr] = useState(3);
  const [setup, setSetup] = useState(3);
  const [cur, setCur] = useState(20);
  const [dma, setDma] = useState<Mode>("steal");
  const p0 = { words, period, isr, setup, span: 1 };
  const span = Math.max(...MODES.map((m) => timeline(m.id, p0).done)) + 2;
  const runs = MODES.map((m) => ({ ...m, r: timeline(m.id, { ...p0, span }) }));
  const c = Math.min(cur, span - 1);
  const d = runs.find((x) => x.id === dma)!.r;
  const moved = d.xfer.filter((x) => x <= c).length;
  const busNow = d.cells[c] === "stall";

  return (
    <Panel title={t("Modes of transfer")} bodyClassName="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Slider label={t("words in the block")} value={words} min={2} max={12} onChange={setWords} color="#a3e635" />
        <Slider label={t("cycles between words")} value={period} min={2} max={12} onChange={setPeriod} color="#a3e635" />
        <Slider label={t("cycles per interrupt")} value={isr} min={1} max={8} onChange={setIsr} color="#a3e635" />
        <Slider label={t("DMA set-up cycles")} value={setup} min={1} max={8} onChange={setSetup} color="#a3e635" />
      </div>
      <div dir="ltr" className="space-y-2 overflow-x-auto">
        {runs.map((m) => (
          <div key={m.id} className="flex min-w-[560px] items-center gap-2">
            <span className="w-40 shrink-0 text-xs font-semibold text-mute" dir="auto">{t(m.label)}</span>
            <div className="relative flex h-5 flex-1 gap-px">
              {m.r.cells.map((cell, k) => (
                <div key={k} className={cn("flex-1 rounded-[2px]", k === c && "ring-2 ring-ink")} style={{ background: CELL_C[cell], opacity: m.r.xfer.includes(k) ? 1 : 0.55 }} />
              ))}
            </div>
            <span className="w-12 shrink-0 text-end font-mono text-xs font-bold" style={{ color: m.r.utilization > 0.7 ? "#34d399" : "#fb7185" }}>
              {Math.round(m.r.utilization * 100)}%
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
        <span><span className="me-1 inline-block h-2 w-2 rounded-full" style={{ background: CELL_C.work }} />{t("CPU runs its own program")}</span>
        <span><span className="me-1 inline-block h-2 w-2 rounded-full" style={{ background: CELL_C.io }} />{t("CPU busy with I/O")}</span>
        <span><span className="me-1 inline-block h-2 w-2 rounded-full" style={{ background: CELL_C.stall }} />{t("bus lent to the DMA controller")}</span>
        <span>{t("bright cell = a word reaches memory · % = CPU time left for useful work")}</span>
      </div>

      <div className="grid gap-4 border-t border-line pt-4 lg:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <Slider label={t("cycle")} value={c} min={0} max={span - 1} onChange={setCur} color="#a3e635" />
          <Segmented value={dma} onChange={setDma} color="#a3e635" options={[{ value: "steal", label: t("cycle stealing") }, { value: "burst", label: t("burst") }]} />
          <p className="text-xs leading-relaxed text-dim">{ts(MODES.find((m) => m.id === dma)!.text)}</p>
        </div>
        <div className="grid min-w-[16rem] grid-cols-2 gap-1.5 text-xs [&>span:nth-child(odd)]:font-mono">
          <div className="col-span-2 text-[10px] uppercase tracking-widest text-dim">{tf("DMA controller at cycle {c}", { c })}</div>
          <span className="text-dim" dir="auto">{t("address register")}</span>
          <span className="text-ink">{(BASE + moved).toString(16).toUpperCase()}</span>
          <span className="text-dim" dir="auto">{t("word count")}</span>
          <span className={words - moved ? "text-ink" : "font-bold text-good"}>{words - moved}</span>
          <span className="text-dim" dir="auto">{t("control")}</span>
          <span className="text-ink">write · {c < setup ? "load" : words - moved ? "run" : "done"}</span>
          <span className="text-dim">BR / BG</span>
          <span className={busNow ? "font-bold text-bad" : "text-dim"}>{busNow ? "1 / 1" : "0 / 0"}</span>
          <span className="text-dim" dir="auto">{t("interrupt")}</span>
          <span className={c >= d.done - isr && c < d.done ? "font-bold text-mem" : "text-dim"}>{c >= d.done - isr && c < d.done ? "1" : "0"}</span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {tf("Programmed I/O leaves the CPU {a}% of this window; DMA leaves {b}%. The slower the device compared with the CPU, the bigger the gap. During a DMA cycle the CPU raises bus grant (BG) in answer to bus request (BR) and floats its address and data lines.", {
          a: Math.round(runs[0].r.utilization * 100),
          b: Math.round(runs[2].r.utilization * 100),
        })}
      </p>
    </Panel>
  );
}
