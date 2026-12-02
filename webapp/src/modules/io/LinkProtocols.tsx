import { useState } from "react";
import { Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { bitStuff, unstuff } from "../../lib/serial";
import { cn } from "../../utils/cn";

const FLAG = "01111110";

function Bits({ s, hot, color }: { s: string; hot?: Set<number>; color: string }) {
  return (
    <span className="font-mono text-sm tracking-wider">
      {[...s].map((b, i) => (
        <span key={i} className={cn(hot?.has(i) && "rounded bg-bad/30 font-bold text-bad")} style={hot?.has(i) ? undefined : { color }}>
          {b}
        </span>
      ))}
    </span>
  );
}

function BitOriented() {
  const { t, tf } = useLang();
  const [data, setData] = useState("0111111011111100111110");
  const clean = data.replace(/[^01]/g, "").slice(0, 64);
  const { out, stuffed } = bitStuff(clean);
  return (
    <div className="space-y-3">
      <input value={data} onChange={(e) => setData(e.target.value)} dir="ltr" spellCheck={false} aria-label="bits" className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-[13px] text-ink outline-none focus:border-io" />
      <div dir="ltr" className="space-y-1.5 overflow-x-auto rounded-xl border border-line bg-bg/50 p-3 text-start">
        <div><span className="me-2 text-[10px] uppercase text-dim" dir="auto">{t("data")}</span><Bits s={clean} color="#98a4cb" /></div>
        <div>
          <span className="me-2 text-[10px] uppercase text-dim" dir="auto">{t("line")}</span>
          <Bits s={FLAG} color="#a3e635" /> <Bits s={out} hot={new Set(stuffed)} color="#e8ecfb" /> <Bits s={FLAG} color="#a3e635" />
        </div>
        <div><span className="me-2 text-[10px] uppercase text-dim" dir="auto">{t("received")}</span><Bits s={unstuff(out)} color="#34d399" /> {unstuff(out) === clean ? "✓" : "✗"}</div>
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {tf("A bit-oriented frame (HDLC, SDLC) starts and ends with the flag 01111110. To keep the flag unique, the sender inserts a 0 after every five 1s in the data ({n} inserted here, in red) and the receiver removes it. Any bit pattern can be sent, at a cost of at most one bit in six.", { n: stuffed.length })}{" "}
        {t("Fields inside a real frame: address, control, data, and a CRC check.")}
      </p>
    </div>
  );
}

const CTRL = { SYN: 0x16, SOH: 0x01, STX: 0x02, ETX: 0x03 };
function CharOriented() {
  const { t } = useLang();
  const [text, setText] = useState("HI");
  const body = [...text.slice(0, 12)].map((c) => c.charCodeAt(0) & 0x7f);
  const bcc = body.reduce((a, b) => a ^ b, 0);
  const cells: { label: string; code: number; ctrl: boolean }[] = [
    { label: "SYN", code: CTRL.SYN, ctrl: true },
    { label: "SYN", code: CTRL.SYN, ctrl: true },
    { label: "SOH", code: CTRL.SOH, ctrl: true },
    { label: "hdr", code: 0x41, ctrl: false },
    { label: "STX", code: CTRL.STX, ctrl: true },
    ...body.map((c) => ({ label: String.fromCharCode(c), code: c, ctrl: false })),
    { label: "ETX", code: CTRL.ETX, ctrl: true },
    { label: "BCC", code: bcc, ctrl: false },
  ];
  return (
    <div className="space-y-3">
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={12} dir="ltr" aria-label="text" className="w-48 rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-[13px] text-ink outline-none focus:border-io" />
      <div dir="ltr" className="flex flex-wrap gap-1">
        {cells.map((c, i) => (
          <div key={i} className={cn("rounded-lg border px-1.5 py-1 text-center font-mono", c.ctrl ? "border-mem/60 bg-mem/10 text-mem" : c.label === "BCC" ? "border-cpu/60 bg-cpu/10 text-cpu" : "border-line text-ink")}>
            <div className="text-xs font-bold">{c.label}</div>
            <div className="text-[9px] text-dim">{c.code.toString(16).toUpperCase().padStart(2, "0")}</div>
          </div>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {t("A character-oriented protocol frames text with control characters: SYN characters let the receiver lock onto character boundaries, SOH starts the header, STX and ETX bracket the text, and the block check character (here the XOR of the text bytes) catches errors. The weakness: the text itself must never contain ETX, so binary data needs extra escape characters.")}
      </p>
    </div>
  );
}

export function LinkProtocols() {
  const { t } = useLang();
  const [tab, setTab] = useState<"bit" | "char">("bit");
  return (
    <Panel title={t("Serial communication protocols")} right={<Segmented value={tab} onChange={setTab} color="#a3e635" options={[{ value: "bit", label: t("bit-oriented") }, { value: "char", label: t("character-oriented") }]} />}>
      {tab === "bit" ? <BitOriented /> : <CharOriented />}
    </Panel>
  );
}
