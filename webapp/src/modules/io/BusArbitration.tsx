import { useState } from "react";
import { Button, Panel, Segmented, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

type Mode = "serial" | "parallel" | "polling";
const N = 4;

/** Order in which masters are considered: fixed 0…3, or starting just after the last winner. */
const order = (start: number) => Array.from({ length: N }, (_, k) => (start + k) % N);

export function BusArbitration() {
  const { t, tf } = useLang();
  const [mode, setMode] = useState<Mode>("serial");
  const [rotate, setRotate] = useState(false);
  const [req, setReq] = useState([false, true, true, true]);
  const [last, setLast] = useState(-1);
  const [history, setHistory] = useState<number[]>([]);
  const [polled, setPolled] = useState<number[]>([]);

  const dynamic = mode === "polling" || (mode === "parallel" && rotate);
  const seq = order(dynamic ? last + 1 : 0);
  const winner = seq.find((i) => req[i]) ?? -1;

  const grant = () => {
    if (winner < 0) return;
    setPolled(mode === "polling" ? seq.slice(0, seq.indexOf(winner) + 1) : []);
    setHistory([...history, winner].slice(-12));
    setLast(winner);
    setReq(req.map((r, i) => (i === winner ? false : r))); // served: it drops its request
  };
  const reset = () => {
    setReq([false, true, true, true]);
    setLast(-1);
    setHistory([]);
    setPolled([]);
  };

  return (
    <Panel
      title={t("Bus arbitration")}
      right={<Segmented value={mode} onChange={(v) => { setMode(v); setPolled([]); }} color="#a3e635" options={[{ value: "serial", label: t("serial (daisy chain)") }, { value: "parallel", label: t("parallel") }, { value: "polling", label: t("polling") }]} />}
      bodyClassName="space-y-4"
    >
      <div dir="ltr" className="flex flex-wrap items-center gap-2">
        {Array.from({ length: N }, (_, i) => (
          <div key={i} className={cn("w-28 rounded-xl border px-2 py-2 text-center", i === winner ? "border-io bg-io/10" : "border-line")}>
            <div className="text-xs font-semibold text-ink">{tf("master {i}", { i })}</div>
            <button type="button" onClick={() => setReq(req.map((r, k) => (k === i ? !r : r)))} className={cn("mt-1 rounded border px-2 py-0.5 font-mono text-[11px]", req[i] ? "border-mem/70 text-mem" : "border-line text-dim")}>
              BR={req[i] ? 1 : 0}
            </button>
            <div className={cn("mt-1 font-mono text-[10px]", i === winner ? "font-bold text-io" : "text-dim")}>
              {mode === "serial" ? `PI=${seq.slice(0, seq.indexOf(i)).every((k) => !req[k]) ? 1 : 0}` : mode === "polling" ? `addr ${i.toString(2).padStart(2, "0")}` : `prio ${seq.indexOf(i)}`}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" color="#a3e635" onClick={grant} disabled={winner < 0}>{t("Grant the bus")}</Button>
        <Button variant="ghost" onClick={reset}>{t("↺ Reset")}</Button>
        {mode === "parallel" && <Switch on={rotate} onChange={setRotate} color="#a3e635" label={t("rotating priority")} hint={t("the last winner drops to the lowest priority")} />}
        <span className="ms-auto text-sm text-mute">
          {winner >= 0 ? tf("Next grant: master {i}", { i: winner }) : t("No master is requesting the bus.")}
        </span>
      </div>

      <div dir="ltr" className="flex flex-wrap items-center gap-1 font-mono text-xs">
        <span className="me-1 text-dim" dir="auto">{t("grants:")}</span>
        {history.length ? history.map((h, k) => <span key={k} className="rounded border border-io/50 px-1.5 text-io">{h}</span>) : <span className="text-dim">—</span>}
        {polled.length > 0 && <span className="ms-3 text-dim">{t("poll count:")} {polled.map((x) => x.toString(2).padStart(2, "0")).join(" → ")} ✓</span>}
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {mode === "serial"
          ? t("One bus-grant line runs from master to master. The first one in line that wants the bus keeps the grant and blocks everyone after it, so the master nearest the arbiter always wins. Cheap, but low-priority masters can starve.")
          : mode === "parallel"
            ? t("Every master has its own request line into a priority encoder; a decoder sends the grant back on that master's own line. With rotating priority the winner moves to the back of the queue, so everyone is served in turn.")
            : t("The arbiter puts a count on a few poll lines. The master whose address matches and that wants the bus answers busy; otherwise the count moves on. Starting each round after the last winner makes polling fair, and the order is just a counter that software can change.")}
      </p>
    </Panel>
  );
}
