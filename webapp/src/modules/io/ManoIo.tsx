import { useEffect, useState } from "react";
import { Button, Panel, Segmented, Switch, Tag, hex } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { INTERRUPT, POLLING, boot, step, typeKey, type IoState, type StepKind } from "../../lib/manoio";
import { cn } from "../../utils/cn";

const PROGRAMS = { polling: { code: POLLING, start: 2, online: true }, interrupt: { code: INTERRUPT, start: 2, online: false } };
type Prog = keyof typeof PROGRAMS;
const fresh = (p: Prog) => boot(PROGRAMS[p].code, PROGRAMS[p].online, PROGRAMS[p].start);

function Reg({ name, value, hot }: { name: string; value: string; hot?: boolean }) {
  return (
    <div className={cn("rounded-lg border px-2 py-1 font-mono", hot ? "border-io bg-io/15" : "border-line")}>
      <div className="text-[10px] text-dim">{name}</div>
      <div className={cn("text-sm font-bold", hot ? "text-io" : "text-ink")}>{value}</div>
    </div>
  );
}

export function ManoIo() {
  const { t, ts, tf } = useLang();
  const [prog, setProg] = useState<Prog>("polling");
  const [s, setS] = useState<IoState>(() => fresh("polling"));
  const [last, setLast] = useState<{ kind: StepKind; text: string } | null>(null);
  const [key, setKey] = useState("H");
  const [playing, setPlaying] = useState(false);

  const doStep = () => {
    const w = s.mem[s.pc];
    const r = step(s);
    setS(r.s);
    setLast({ kind: r.kind, text: r.kind === "interrupt" ? "" : typeof w === "number" ? "data" : `${w.op}${w.addr !== undefined ? ` ${w.addr}${w.ind ? " I" : ""}` : ""}${r.skipped ? "  (skip)" : ""}` });
  };
  useEffect(() => {
    if (!playing || s.halted) return;
    const id = window.setTimeout(doStep, 350);
    return () => window.clearTimeout(id);
  });
  const load = (p: Prog) => {
    setProg(p);
    setS(fresh(p));
    setLast(null);
    setPlaying(false);
  };

  return (
    <Panel
      title={t("I/O instructions and the interrupt cycle")}
      right={<Segmented value={prog} onChange={load} color="#a3e635" options={[{ value: "polling", label: t("polling echo") }, { value: "interrupt", label: t("interrupt-driven input") }]} />}
      bodyClassName="space-y-4"
    >
      <div className="grid items-start grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div dir="ltr" className="max-h-[22rem] overflow-y-auto rounded-xl border border-line bg-bg/50 p-2 font-mono text-xs">
          {s.mem.map((w, a) => {
            const isPc = a === s.pc && !s.r;
            if (typeof w === "number" && w === 0 && a > 1 && !(prog === "interrupt" && a >= 20)) return null;
            return (
              <div key={a} className={cn("grid grid-cols-[2rem_6rem_1fr] gap-2 rounded px-1.5 py-0.5", isPc ? "bg-io/20 text-io" : "text-mute")}>
                <span className="text-dim">{hex(a, 2)}</span>
                <span className="font-bold">{typeof w === "number" ? hex(w, 4) : `${w.op}${w.addr !== undefined ? ` ${hex(w.addr, 2)}` : ""}${w.ind ? " I" : ""}`}</span>
                <span className="truncate text-dim" dir="auto">{typeof w === "number" ? (a === 0 ? t("return address") : a === 20 ? "COUNT" : a === 21 ? "ONE" : a === 22 ? "SAVE" : a === 23 ? "KEY" : "") : w.note ? t(w.note) : ""}</span>
              </div>
            );
          })}
        </div>
        <div className="space-y-3">
          <div dir="ltr" className="grid grid-cols-4 gap-1.5">
            <Reg name="PC" value={hex(s.pc, 2)} />
            <Reg name="AC" value={hex(s.ac, 4)} />
            <Reg name="INPR" value={s.inpr ? `${hex(s.inpr)} '${String.fromCharCode(s.inpr)}'` : "00"} />
            <Reg name="OUTR" value={hex(s.outr)} />
            <Reg name="FGI" value={s.fgi ? "1" : "0"} hot={s.fgi} />
            <Reg name="FGO" value={s.fgo ? "1" : "0"} hot={s.fgo} />
            <Reg name="IEN" value={s.ien ? "1" : "0"} hot={s.ien} />
            <Reg name="R" value={s.r ? "1" : "0"} hot={s.r} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" color="#a3e635" onClick={doStep} disabled={s.halted}>{s.r ? t("Interrupt cycle ▸") : t("Step ▸")}</Button>
            <Button onClick={() => setPlaying((v) => !v)} active={playing}>{playing ? t("‖ Pause") : t("▶ Play")}</Button>
            <Button variant="ghost" onClick={() => load(prog)}>{t("↺ Reset")}</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input value={key} maxLength={1} onChange={(e) => setKey(e.target.value)} dir="ltr" aria-label={ts("key")} className="w-10 rounded-lg border border-line bg-bg/70 px-2 py-1 text-center font-mono text-ink outline-none focus:border-io" />
            <Button onClick={() => key && setS(typeKey(s, key.charCodeAt(0)))}>{t("Press the key")}</Button>
            <Switch on={s.online} onChange={(v) => setS({ ...s, online: v, fgo: v && s.printerBusy === 0 })} color="#a3e635" label={t("printer online")} />
          </div>
          <div dir="ltr" className="flex items-center gap-2 font-mono text-xs">
            <span className="text-dim" dir="auto">{t("printer:")}</span>
            <span className="min-w-[6rem] rounded border border-line bg-bg/60 px-2 py-0.5 text-ink">{s.printed || " "}</span>
            {s.printerBusy > 0 && <Tag color="#fbbf24">busy {s.printerBusy}</Tag>}
            {s.lost > 0 && <Tag color="#fb7185">{s.lost} lost</Tag>}
          </div>
          <div className="rounded-lg border border-line bg-bg/50 px-3 py-2 text-xs text-mute">
            {last?.kind === "interrupt" ? (
              <div dir="ltr" className="space-y-0.5 text-start font-mono text-io">
                <div>RT0: AR ← 0, TR ← PC</div>
                <div>RT1: M[AR] ← TR, PC ← 0</div>
                <div>RT2: PC ← PC + 1, IEN ← 0, R ← 0</div>
              </div>
            ) : last ? (
              <span dir="ltr" className="font-mono text-ink">{last.text}</span>
            ) : (
              t("Step through the program, then press the key and watch the flags.")
            )}
            {s.r && <div className="mt-1 text-mem">{t("R = 1: instead of fetching the next instruction, the CPU runs the interrupt cycle.")}</div>}
          </div>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {prog === "polling"
          ? t("SKI and SKO skip the next instruction when their flag is 1, so each two-instruction loop waits for the device. INP copies INPR into AC and clears FGI; OUT copies AC into OUTR and clears FGO until the printer finishes. Most of the time is spent spinning.")
          : tf("ION sets IEN. When an instruction ends with IEN = 1 and a flag set, R becomes 1 and the interrupt cycle stores PC in word 0, jumps to word 1 and clears IEN. The service routine saves AC, reads the key, restores AC, turns interrupts back on and returns with BUN 0 I. COUNT is now {c}: the main program keeps working between keys. Put the printer online to see why every device needs its own mask: FGO stays 1 and interrupts never stop.", { c: typeof s.mem[20] === "number" ? s.mem[20] : 0 })}
      </p>
    </Panel>
  );
}
