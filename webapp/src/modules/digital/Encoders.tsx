import { useState } from "react";
import { Panel } from "../../components/ui";
import { Lamp, SvgSwitch, Wire } from "../../components/gates";
import { SIGNAL } from "../../lib/theme";
import { useLang } from "../../lib/i18n";
import { priorityEncode } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";

const bit = (v: number, i: number) => (v >> i) & 1;

function Block({ x, y, w, h, title, sub }: { x: number; y: number; w: number; h: number; title: string; sub: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={SIGNAL.body} stroke="#7482b0" strokeWidth={2.5} />
      <text x={x + w / 2} y={y + h / 2 - 4} fontSize={14} fontWeight={800} fill={SIGNAL.text} textAnchor="middle">{title}</text>
      <text x={x + w / 2} y={y + h / 2 + 14} fontSize={11} fontWeight={700} fill={SIGNAL.mute} textAnchor="middle">{sub}</text>
    </g>
  );
}

/* ── 8→3 encoder (one-hot in) ──────────────────────────── */

export function Encoder() {
  const { t } = useLang();
  const [ins, setIns] = useState(1 << 5);
  const n1 = ins.toString(2).split("1").length - 1;
  // plain OR encoder: A₂ = D₄+D₅+D₆+D₇, A₁ = D₂+D₃+D₆+D₇, A₀ = D₁+D₃+D₅+D₇
  const out = [0, 1, 2].map((k) => ([0, 1, 2, 3, 4, 5, 6, 7].some((i) => bit(ins, i) && bit(i, k)) ? 1 : 0));
  const code = out[2] * 4 + out[1] * 2 + out[0];
  const ys = Array.from({ length: 8 }, (_, i) => 30 + i * 34);
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
      <Panel title={t("8×3 encoder — three OR gates")} bodyClassName="overflow-x-auto">
        <div dir="ltr">
          <svg width={400} height={310} className="max-w-full">
            <Block x={150} y={20} w={110} h={270} title="ENC" sub="8 → 3" />
            {ys.map((y, i) => (
              <g key={i}>
                <SvgSwitch x={50} cy={y} value={bit(ins, i)} label={`D${i}`} onToggle={() => setIns(ins ^ (1 << i))} />
                <Wire pts={[[100, y], [150, y]]} on={!!bit(ins, i)} />
              </g>
            ))}
            {[2, 1, 0].map((k, j) => (
              <g key={k}>
                <Wire pts={[[260, 100 + j * 55], [300, 100 + j * 55]]} on={!!out[k]} />
                <Lamp x={316} y={100 + j * 55} value={out[k]} label={`A${k}`} />
              </g>
            ))}
          </svg>
        </div>
      </Panel>
      <Panel title={t("What the encoder does")}>
        <div className="font-mono text-[14px] leading-7 text-ink" dir="ltr">
          <div>A₂ = D₄ + D₅ + D₆ + D₇</div>
          <div>A₁ = D₂ + D₃ + D₆ + D₇</div>
          <div>A₀ = D₁ + D₃ + D₅ + D₇</div>
        </div>
        <div className={cn("mt-3 rounded-lg px-3 py-2 text-[13px] font-semibold", n1 === 1 ? "bg-good/10 text-good" : "bg-bad/10 text-bad")}>
          {n1 === 1
            ? t("Exactly one input is 1, so the output is its index in binary.")
            : n1 === 0
              ? t("No input is active, yet the output reads 000 — the same as D₀. A plain encoder cannot tell these apart.")
              : t("Two or more inputs are active: the outputs OR their codes together and name an input that may not even be on.")}
        </div>
        <div className="mt-2 font-mono text-sm text-mute" dir="ltr">A₂A₁A₀ = {code.toString(2).padStart(3, "0")} = {code}</div>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {t("An encoder is a decoder run backwards: 2ⁿ input lines in, the n-bit number of the active line out. Each output bit is just the OR of the inputs whose index has that bit set. Try turning on two inputs to see why the next tab exists.")}
        </p>
      </Panel>
    </div>
  );
}

/* ── 4→2 priority encoder with V ───────────────────────── */

export function PriorityEncoder() {
  const { t } = useLang();
  const [ins, setIns] = useState(0b0110);
  const arr = [0, 1, 2, 3].map((i) => bit(ins, i));
  const r = priorityEncode(arr);
  const rows: { d: string; x: number; y: number; v: number }[] = [
    { d: "0000", x: 0, y: 0, v: 0 },
    { d: "1000", x: 0, y: 0, v: 1 },
    { d: "X100", x: 0, y: 1, v: 1 },
    { d: "XX10", x: 1, y: 0, v: 1 },
    { d: "XXX1", x: 1, y: 1, v: 1 },
  ];
  const active = r.valid ? r.code + 1 : 0;
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-2">
      <Panel title={t("4×2 priority encoder")}>
        <div className="mb-4 flex flex-wrap items-center gap-2" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIns(ins ^ (1 << i))}
              className={cn("rounded-lg border px-3 py-2 font-mono text-sm font-bold active:scale-95", arr[i] ? "border-[#fb923c] bg-[#fb923c]/15 text-[#fb923c]" : "border-line bg-raised text-dim")}
            >
              D{i} = {arr[i]}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 font-mono" dir="ltr">
          {[
            ["x", r.valid ? bit(r.code, 1) : 0],
            ["y", r.valid ? bit(r.code, 0) : 0],
            ["V", r.valid],
          ].map(([k, v]) => (
            <div key={k as string} className={cn("rounded-xl border px-3 py-2 text-center", v ? "border-logic/60 bg-logic/10 text-logic" : "border-line bg-bg/50 text-dim")}>
              <div className="text-[11px]">{k}</div>
              <div className="text-xl font-bold">{v}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {r.valid
            ? t("The highest-numbered active input wins; every lower input is a don't-care. V = 1 says the code is real.")
            : t("No input is active: V = 0 marks the output as meaningless, which fixes the plain encoder's 000 ambiguity.")}
        </p>
      </Panel>
      <Panel title={t("Condensed truth table")}>
        <table className="w-full text-center font-mono text-[14px]" dir="ltr">
          <thead>
            <tr className="text-[11px] text-dim"><th className="pb-1">D₀D₁D₂D₃</th><th>x</th><th>y</th><th>V</th></tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={cn("border-t border-line/50", i === active ? "bg-[#fb923c]/15 text-ink" : "text-dim")}>
                <td className="py-1">{row.d}</td>
                <td>{row.v ? row.x : "X"}</td>
                <td>{row.v ? row.y : "X"}</td>
                <td className="font-bold">{row.v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 font-mono text-[13px] leading-6 text-ink" dir="ltr">
          <div>x = D₂ + D₃</div>
          <div>y = D₃ + D₁D₂′</div>
          <div>V = D₀ + D₁ + D₂ + D₃</div>
        </div>
        <p className="mt-2 text-[12px] text-dim">{t("Five rows cover all sixteen input combinations thanks to the X entries. Interrupt controllers use exactly this circuit to pick the most urgent request.")}</p>
      </Panel>
    </div>
  );
}

/* ── 1→4 demultiplexer ─────────────────────────────────── */

export function Demux() {
  const { t } = useLang();
  const [d, setD] = useState(1);
  const [s, setS] = useState(2);
  const [en, setEn] = useState(1);
  const outs = [0, 1, 2, 3].map((i) => (en && i === s ? d : 0));
  return (
    <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
      <Panel title={t("1×4 demultiplexer")} bodyClassName="overflow-x-auto">
        <div dir="ltr">
          <svg width={420} height={260} className="max-w-full">
            <path d="M160 30 L270 60 L270 200 L160 230 Z" fill={SIGNAL.body} stroke="#7482b0" strokeWidth={2.5} />
            <text x={215} y={128} fontSize={13} fontWeight={800} fill={SIGNAL.text} textAnchor="middle">DEMUX</text>
            <text x={215} y={146} fontSize={11} fontWeight={700} fill={SIGNAL.mute} textAnchor="middle">1 → 4</text>
            <SvgSwitch x={40} cy={130} value={d} label="D" onToggle={() => setD(1 - d)} />
            <Wire pts={[[92, 130], [160, 130]]} on={!!d} w={3} />
            {[0, 1, 2, 3].map((i) => {
              const y = 75 + i * 37;
              return (
                <g key={i}>
                  <Wire pts={[[270, y], [320, y]]} on={!!outs[i]} w={i === s ? 3 : 2} />
                  <Lamp x={336} y={y} value={outs[i]} label={`Y${i}`} />
                </g>
              );
            })}
            <SvgSwitch x={40} cy={205} value={bit(s, 1)} label="S1" onToggle={() => setS(s ^ 2)} />
            <SvgSwitch x={40} cy={240} value={bit(s, 0)} label="S0" onToggle={() => setS(s ^ 1)} />
            <Wire pts={[[92, 205], [200, 205], [200, 219]]} on={!!bit(s, 1)} />
            <Wire pts={[[92, 240], [235, 240], [235, 210]]} on={!!bit(s, 0)} />
            <SvgSwitch x={300} cy={30} value={en} label="E" onToggle={() => setEn(1 - en)} />
            <Wire pts={[[300, 30], [240, 30], [240, 52]]} on={!!en} />
          </svg>
        </div>
      </Panel>
      <Panel title={t("One input, routed to the selected output")}>
        <div className="font-mono text-[14px] leading-7 text-ink" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={i === s ? "text-[#fb923c]" : ""}>
              Y{i} = E·{bit(i, 1) ? "S₁" : "S₁′"}{bit(i, 0) ? "S₀" : "S₀′"}·D = {outs[i]}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {t("Compare the equations with a 2×4 decoder with enable: they are identical once you rename the enable as the data input. That is why chip catalogues sell one part as a “decoder/demultiplexer” — feed data into E and the select lines choose which output carries it.")}
        </p>
      </Panel>
    </div>
  );
}
