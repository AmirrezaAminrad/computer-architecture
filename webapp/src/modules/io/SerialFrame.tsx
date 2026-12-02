import { useState } from "react";
import { Panel, Segmented, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { frame, frameBits, type BitKind, type Parity } from "../../lib/serial";
import { Wave } from "./Wave";

const KIND_C: Record<BitKind, string> = { start: "#fb7185", data: "#38bdf8", parity: "#a78bfa", stop: "#34d399" };
const fmtT = (s: number) => (s >= 1 ? `${s.toFixed(2)} s` : s >= 1e-3 ? `${(s * 1e3).toFixed(2)} ms` : `${(s * 1e6).toFixed(1)} µs`);

export function SerialFrame() {
  const { t, tf } = useLang();
  const [ch, setCh] = useState("A");
  const [dataBits, setDataBits] = useState(8);
  const [parity, setParity] = useState<Parity>("even");
  const [stop, setStop] = useState(1);
  const [baud, setBaud] = useState(9600);
  const [msg, setMsg] = useState(1000);
  const code = (ch.codePointAt(0) ?? 0) & ((1 << dataBits) - 1);
  const bits = frame(code, dataBits, parity, stop);
  const per = frameBits(dataBits, parity, stop);
  const line = [1, 1, ...bits.map((b) => b.v), 1, 1];

  return (
    <Panel title={t("Asynchronous serial frame")} bodyClassName="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <label className="block">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Character")}</div>
          <input value={ch} maxLength={1} onChange={(e) => setCh(e.target.value || " ")} dir="ltr" className="w-14 rounded-lg border border-line bg-bg/70 px-2 py-1 text-center font-mono text-lg text-ink outline-none focus:border-io" />
        </label>
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Data bits")}</div>
          <Segmented value={dataBits} onChange={setDataBits} color="#a3e635" options={[5, 6, 7, 8].map((v) => ({ value: v, label: String(v) }))} />
        </div>
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Parity")}</div>
          <Segmented value={parity} onChange={setParity} color="#a3e635" options={[{ value: "none", label: t("none") }, { value: "even", label: t("even") }, { value: "odd", label: t("odd") }]} />
        </div>
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Stop bits")}</div>
          <Segmented value={stop} onChange={setStop} color="#a3e635" options={[1, 2].map((v) => ({ value: v, label: String(v) }))} />
        </div>
        <span dir="ltr" className="font-mono text-xs text-mute">code = 0x{code.toString(16).toUpperCase()} = {code.toString(2).padStart(dataBits, "0")}</span>
      </div>

      <Wave
        sigs={[{ name: "TxD", color: "#a3e635", v: line }]}
        slotW={34}
        nameW={44}
        marks={bits.map((b, i) => ({ at: i + 2.5, label: b.kind === "data" ? `d${b.i}` : b.kind === "start" ? "S" : b.kind === "parity" ? "P" : "T", color: KIND_C[b.kind] }))}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
        {(Object.keys(KIND_C) as BitKind[]).map((k) => (
          <span key={k}>
            <span className="me-1 inline-block h-2 w-2 rounded-full" style={{ background: KIND_C[k] }} />
            {t(k === "start" ? "start bit (0)" : k === "data" ? "data, LSB first" : k === "parity" ? "parity bit" : "stop bit (1)")}
          </span>
        ))}
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Baud rate")}</div>
          <Segmented value={baud} onChange={setBaud} color="#a3e635" options={[300, 1200, 9600, 115200].map((v) => ({ value: v, label: String(v) }))} />
        </div>
        <Slider label={t("Message length")} value={msg} min={10} max={10000} step={10} onChange={setMsg} format={(v) => tf("{n} characters", { n: v })} color="#a3e635" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t("bits per character")} value={per} sub={tf("{d} of them data", { d: dataBits })} />
        <Stat label={t("bit time")} value={fmtT(1 / baud)} />
        <Stat label={t("characters / s")} value={Math.floor(baud / per)} color="#a3e635" />
        <Stat label={t("whole message")} value={fmtT((msg * per) / baud)} sub={tf("efficiency {p}%", { p: Math.round((dataBits / per) * 100) })} />
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {t("The line rests at 1. A falling edge (start bit) wakes the receiver, which then samples each bit in its middle using its own clock; the stop bits guarantee a return to 1 before the next frame. Because each frame resynchronises the receiver, the two clocks only have to agree for about ten bits.")}
      </p>
    </Panel>
  );
}
