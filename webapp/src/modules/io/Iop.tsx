import { useState } from "react";
import { Button, Panel, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

type Lane = "cpu" | "iop";
// command words of the I/O program the IOP fetches from memory
const CMDS = [
  { op: "READ", dev: "disk 2", addr: 0x3000, count: 128 },
  { op: "READ", dev: "disk 2", addr: 0x3400, count: 64 },
  { op: "WRITE", dev: "tape 1", addr: 0x3000, count: 192 },
];
const STEPS: { lane: Lane; text: string; cmd?: number }[] = [
  { lane: "cpu", text: "CPU sends a test I/O instruction: is the path to the device free?" },
  { lane: "iop", text: "IOP writes its status word into a fixed memory location." },
  { lane: "cpu", text: "CPU reads the status word. All clear, so it sends start I/O with the address of the I/O program in memory." },
  { lane: "cpu", text: "CPU goes back to its own programs. From here on it is free." },
  { lane: "iop", text: "IOP fetches command word 1 and moves the block between device and memory, stealing memory cycles.", cmd: 0 },
  { lane: "iop", text: "Command word 1 asked to chain, so the IOP goes straight on to command word 2.", cmd: 1 },
  { lane: "iop", text: "Command word 3 copies the data to tape; this is the last command.", cmd: 2 },
  { lane: "iop", text: "IOP requests an interrupt and stores a status word describing how the transfer went." },
  { lane: "cpu", text: "CPU answers the interrupt, reads the status word and checks for errors. One request, three transfers." },
];

export function Iop() {
  const { t, tf } = useLang();
  const [k, setK] = useState(0);
  const st = k > 0 ? STEPS[k - 1] : null;

  return (
    <Panel title={t("CPU and I/O processor")} right={<Tag color="#a3e635">{tf("step {k} / {n}", { k, n: STEPS.length })}</Tag>} bodyClassName="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2">
        {(["cpu", "iop"] as Lane[]).map((lane) => (
          <div key={lane} className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-dim">{lane === "cpu" ? t("CPU") : t("IOP")}</div>
            {STEPS.map((s, i) =>
              s.lane === lane ? (
                <div key={i} className={cn("rounded-lg border px-2.5 py-1.5 text-xs transition-colors", i === k - 1 ? "border-io bg-io/15 text-ink" : i < k ? "border-line text-mute" : "border-line/40 text-dim/50")}>
                  <span className="me-1 font-mono text-dim">{i + 1}.</span>
                  {t(s.text)}
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" color="#a3e635" onClick={() => setK(Math.min(STEPS.length, k + 1))} disabled={k >= STEPS.length}>{t("Step ▸")}</Button>
        <Button onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}>{t("◂ Back")}</Button>
        <Button variant="ghost" onClick={() => setK(0)}>{t("↺ Reset")}</Button>
      </div>
      <div dir="ltr" className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-center font-mono text-xs">
          <thead>
            <tr className="text-[10px] uppercase tracking-widest text-dim">
              <th className="text-start">#</th>{["operation", "device", "memory address", "word count", "chain", "done"].map((h) => <th key={h} dir="auto">{t(h)}</th>)}
            </tr>
          </thead>
          <tbody>
            {CMDS.map((c, i) => {
              const at = STEPS.findIndex((s) => s.cmd === i) + 1;
              return (
                <tr key={i} className={cn(st?.cmd === i ? "bg-io/15 text-io" : "text-mute")}>
                  <td className="py-1 text-start">{i + 1}</td>
                  <td>{c.op}</td>
                  <td>{c.dev}</td>
                  <td>{c.addr.toString(16).toUpperCase()}</td>
                  <td>{c.count}</td>
                  <td>{i < CMDS.length - 1 ? "1" : "0"}</td>
                  <td>{k >= at ? "✓" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {t("A DMA controller moves one block and then needs the CPU again. An I/O processor (a channel) is a small processor of its own: it fetches and runs a list of command words from memory, so the CPU only starts the job and checks the result.")}
      </p>
    </Panel>
  );
}
