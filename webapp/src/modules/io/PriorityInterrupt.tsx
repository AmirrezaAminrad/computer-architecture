import { useState } from "react";
import { Panel, Segmented, Switch, Tag, hex } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

const DEVS = ["Disk", "Printer", "Reader", "Keyboard"]; // index 0 = highest priority
const VAD = (i: number) => i * 4; // each service routine gets a 4-word slot in the vector table

function Bit({ on, onClick, label }: { on: boolean; onClick?: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} title={label} className={cn("h-7 w-7 rounded border font-mono text-sm font-bold", on ? "border-io bg-io/20 text-io" : "border-line text-dim", !onClick && "cursor-default")}>
      {on ? 1 : 0}
    </button>
  );
}

export function PriorityInterrupt() {
  const { t, ts, tf } = useLang();
  const [mode, setMode] = useState<"daisy" | "parallel">("daisy");
  const [req, setReq] = useState([false, true, false, true]);
  const [mask, setMask] = useState([true, true, true, true]);
  const [ien, setIen] = useState(true);
  const toggle = (a: boolean[], i: number) => a.map((v, k) => (k === i ? !v : v));

  const live = req.map((r, i) => r && (mode === "daisy" || mask[i]));
  const intLine = live.some(Boolean);
  const ack = ien && intLine;
  const winner = ack ? live.indexOf(true) : -1;
  // daisy chain: PI of device i is the acknowledge passed down by every device above it that is not requesting
  const pi = req.map((_, i) => ack && req.slice(0, i).every((r) => !r));

  return (
    <Panel
      title={t("Priority interrupt")}
      right={<Segmented value={mode} onChange={setMode} color="#a3e635" options={[{ value: "daisy", label: t("daisy chain") }, { value: "parallel", label: t("parallel priority") }]} />}
      bodyClassName="space-y-4"
    >
      <div className="flex flex-wrap items-center gap-4">
        <Switch on={ien} onChange={setIen} color="#a3e635" label="IEN" hint={t("interrupt enable flip-flop in the CPU")} />
        <Tag color={intLine ? "#fbbf24" : "#62709b"}>INT = {intLine ? 1 : 0}</Tag>
        <Tag color={ack ? "#a3e635" : "#62709b"}>INTACK = {ack ? 1 : 0}</Tag>
        {winner >= 0 && <Tag color="#34d399">{tf("VAD = {v} → {d}", { v: hex(VAD(winner)), d: ts(DEVS[winner]) })}</Tag>}
      </div>

      {mode === "daisy" ? (
        <div dir="ltr" className="flex flex-wrap items-stretch gap-1 overflow-x-auto">
          <div className={cn("flex items-center rounded-lg border px-2 text-xs font-bold", ack ? "border-io text-io" : "border-line text-dim")}>CPU</div>
          {DEVS.map((d, i) => {
            const po = pi[i] && !req[i];
            return (
              <div key={d} className="flex items-center gap-1">
                <span className={cn("font-mono text-[10px]", pi[i] ? "text-io" : "text-dim")}>PI={pi[i] ? 1 : 0}→</span>
                <div className={cn("w-24 rounded-lg border px-2 py-2 text-center", i === winner ? "border-good bg-good/15" : "border-line")}>
                  <div className="text-xs font-semibold text-ink" dir="auto">{t(d)}</div>
                  <div className="mt-1 flex items-center justify-center gap-1 font-mono text-[10px] text-dim">
                    RF <Bit on={req[i]} onClick={() => setReq(toggle(req, i))} />
                  </div>
                  <div className={cn("mt-1 font-mono text-[10px]", i === winner ? "font-bold text-good" : "text-dim")}>{i === winner ? `VAD ${hex(VAD(i))}` : `PO=${po ? 1 : 0}`}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div dir="ltr" className="grid gap-4 sm:grid-cols-[auto_auto_1fr]">
          <div className="space-y-1">
            <div className="grid grid-cols-[4.5rem_2rem_2rem_2rem] gap-1 text-[10px] uppercase tracking-widest text-dim">
              <span />
              <span>I</span>
              <span>M</span>
              <span>&</span>
            </div>
            {DEVS.map((d, i) => (
              <div key={d} className="grid grid-cols-[4.5rem_2rem_2rem_2rem] items-center gap-1">
                <span className="text-xs text-mute" dir="auto">{t(d)}</span>
                <Bit on={req[i]} onClick={() => setReq(toggle(req, i))} label={ts("interrupt register")} />
                <Bit on={mask[i]} onClick={() => setMask(toggle(mask, i))} label={ts("mask register")} />
                <Bit on={live[i]} />
              </div>
            ))}
          </div>
          <div className="self-center font-mono text-xs text-dim">→ encoder →</div>
          <table className="self-start text-center font-mono text-xs">
            <thead>
              <tr className="text-[10px] text-dim">
                <th className="px-1.5">I0</th><th className="px-1.5">I1</th><th className="px-1.5">I2</th><th className="px-1.5">I3</th><th className="px-1.5">x</th><th className="px-1.5">y</th><th className="px-1.5">IST</th>
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3, -1].map((row) => {
                const hitRow = winner === row || (row === -1 && !intLine);
                return (
                  <tr key={row} className={cn(hitRow ? "bg-io/15 font-bold text-io" : "text-mute")}>
                    {[0, 1, 2, 3].map((j) => (
                      <td key={j} className="px-1.5 py-0.5">{row === -1 ? 0 : j < row ? 0 : j === row ? 1 : "×"}</td>
                    ))}
                    <td>{row < 0 ? "×" : row >> 1}</td>
                    <td>{row < 0 ? "×" : row & 1}</td>
                    <td>{row < 0 ? 0 : 1}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs leading-relaxed text-dim">
        {mode === "daisy"
          ? t("All devices share one interrupt line. The CPU's acknowledge enters the first device: a device that is not requesting passes it on (PO = PI), one that is requesting keeps it (PO = 0) and puts its vector address on the data bus. Priority is just position in the chain. Click RF to raise a request.")
          : t("Each device has its own bit in the interrupt register; the mask register lets software switch individual devices off. A priority encoder turns the highest surviving request into two bits x y, which form part of the vector address, and IST = 1 tells the CPU an interrupt is pending.")}
      </p>
    </Panel>
  );
}
