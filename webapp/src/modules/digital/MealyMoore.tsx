import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { sequenceDetector, type Machine } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";
import { Wave } from "./Wave";

const O = "#fb923c";

/** Circle-layout state diagram. Mealy edges are labelled x/z, Moore nodes carry their output. */
export function StateDiagram({ m, cur, last }: { m: Machine; cur: number; last?: { from: number; x: number } }) {
  const n = m.names.length;
  const W = 320;
  const H = 260;
  const R = Math.min(62, 30 + n * 10);
  const pos = m.names.map((_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [W / 2 + R * Math.cos(a), H / 2 + R * Math.sin(a)];
  });
  const r = 20;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-full">
      <defs>
        <marker id={`arr-${m.kind}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#62709b" />
        </marker>
      </defs>
      {m.next.flatMap((row, s) =>
        row.map((to, x) => {
          const hot = last && last.from === s && last.x === x;
          const color = hot ? O : "#4a5886";
          const label = m.kind === "mealy" ? `${x}/${m.out[s][x]}` : `${x}`;
          const [x1, y1] = pos[s];
          const [x2, y2] = pos[to];
          if (s === to) {
            // self loop pointing away from the centre
            const ang = Math.atan2(y1 - H / 2, x1 - W / 2) + (x ? 0.5 : -0.5);
            const cx = x1 + Math.cos(ang) * (r + 16);
            const cy = y1 + Math.sin(ang) * (r + 16);
            return (
              <g key={`${s}-${x}`}>
                <circle cx={cx} cy={cy} r={12} fill="none" stroke={color} strokeWidth={hot ? 2.5 : 1.5} />
                <text x={cx + Math.cos(ang) * 22} y={cy + Math.sin(ang) * 22 + 4} fontSize={10} fill={hot ? O : "#98a4cb"} textAnchor="middle" fontFamily="JetBrains Mono, monospace">{label}</text>
              </g>
            );
          }
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy);
          const ux = dx / len;
          const uy = dy / len;
          const bend = 18;
          const mx = (x1 + x2) / 2 - uy * bend;
          const my = (y1 + y2) / 2 + ux * bend;
          const sx = x1 + ux * r;
          const sy = y1 + uy * r;
          const ex = x2 - ux * (r + 2);
          const ey = y2 - uy * (r + 2);
          return (
            <g key={`${s}-${x}`}>
              <path d={`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={hot ? 2.5 : 1.5} markerEnd={`url(#arr-${m.kind})`} />
              <text x={mx - uy * 6} y={my + ux * 6 + 4} fontSize={10} fill={hot ? O : "#98a4cb"} textAnchor="middle" fontFamily="JetBrains Mono, monospace">{label}</text>
            </g>
          );
        }),
      )}
      {pos.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i === cur ? "rgba(251,146,60,.2)" : "#0d1427"} stroke={i === cur ? O : "#7482b0"} strokeWidth={2} />
          <text x={x} y={m.kind === "moore" ? y - 1 : y + 4} fontSize={12} fontWeight={700} fill="#e8ecfb" textAnchor="middle">{m.names[i]}</text>
          {m.kind === "moore" && <text x={x} y={y + 12} fontSize={10} fill={m.out[i][0] ? O : "#62709b"} textAnchor="middle">/{m.out[i][0]}</text>}
        </g>
      ))}
    </svg>
  );
}

function verilog(m: Machine, pattern: string) {
  const w = Math.max(1, Math.ceil(Math.log2(m.names.length)));
  const states = m.names.map((n, i) => `  localparam ${n} = ${w}'d${i};`).join("\n");
  const cases = m.names
    .map((n, s) => `      ${n}: state <= x ? ${m.names[m.next[s][1]]} : ${m.names[m.next[s][0]]};`)
    .join("\n");
  const out =
    m.kind === "moore"
      ? `  assign z = (state == ${m.names[m.names.length - 1]});  // depends on the state only`
      : `  assign z = ${m.names
          .flatMap((n, s) => [0, 1].filter((x) => m.out[s][x]).map((x) => `(state == ${n} && x == 1'b${x})`))
          .join(" || ") || "1'b0"};  // depends on state AND input`;
  return `// ${m.kind === "moore" ? "Moore" : "Mealy"} detector for ${pattern}
module detect_${pattern}_${m.kind} (input clk, rst, x, output z);
${states}
  reg [${w - 1}:0] state;
  always @(posedge clk or posedge rst)
    if (rst) state <= ${m.names[0]};
    else case (state)
${cases}
      default: state <= ${m.names[0]};
    endcase
${out}
endmodule`;
}

export function MealyMoore() {
  const { t, tf } = useLang();
  const [pattern, setPattern] = useState("101");
  const [overlap, setOverlap] = useState(true);
  const [xs, setXs] = useState([1, 0, 1, 0, 1, 1, 0, 1]);
  const [pos, setPos] = useState(xs.length);
  const [view, setView] = useState<"mealy" | "moore">("mealy");
  const mealy = useMemo(() => sequenceDetector(pattern, overlap, "mealy"), [pattern, overlap]);
  const moore = useMemo(() => sequenceDetector(pattern, overlap, "moore"), [pattern, overlap]);
  const trace = (m: Machine) => {
    const st = [0];
    for (const x of xs) st.push(m.next[st[st.length - 1]][x]);
    return st;
  };
  const sMe = trace(mealy);
  const sMo = trace(moore);
  // timing: 4 slots per bit, clock edge at the start of each bit, x changes one slot after the edge
  const S = 4;
  const n = Math.min(pos, xs.length);
  const xAt = (j: number) => {
    const k = Math.floor(j / S);
    return j % S === 0 ? (k > 0 ? xs[k - 1] : 0) : xs[k];
  };
  const len = xs.length * S;
  const rows = [
    { label: "CLK", values: Array.from({ length: len }, (_, j) => (j % S < 2 ? 1 : 0)), color: "#98a4cb" },
    { label: "x", values: Array.from({ length: len }, (_, j) => xAt(j)), color: "#fbbf24" },
    { label: "z Mealy", values: Array.from({ length: len }, (_, j) => mealy.out[sMe[Math.floor(j / S)]][xAt(j)]) },
    { label: "z Moore", values: Array.from({ length: len }, (_, j) => moore.out[sMo[Math.floor(j / S)]][0]), color: "#34d399" },
  ];
  const setPat = (p: string) => {
    const clean = p.replace(/[^01]/g, "").slice(0, 5);
    if (clean.length >= 2) setPattern(clean);
  };
  const feed = (x: number) => {
    const next = [...xs.slice(0, n), x].slice(-14);
    setXs(next);
    setPos(next.length);
  };
  const m = view === "mealy" ? mealy : moore;
  const states = view === "mealy" ? sMe : sMo;
  return (
    <div className="space-y-5">
      <Panel title={t("Sequence detector — Mealy and Moore side by side")}>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-mute">
            {t("Pattern")}
            <input dir="ltr" defaultValue={pattern} onChange={(e) => setPat(e.target.value)} maxLength={5} className="w-20 rounded-lg border border-line bg-bg/60 px-2 py-1 font-mono text-ink outline-none focus:border-[#fb923c]" />
          </label>
          <Switch on={overlap} onChange={setOverlap} label={t("Overlapping matches")} color={O} />
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-mute">{t("Feed a bit")}</span>
            <Button onClick={() => feed(0)}>0</Button>
            <Button onClick={() => feed(1)}>1</Button>
            <Button onClick={() => { setXs([]); setPos(0); }}>{t("↺ Reset")}</Button>
          </div>
        </div>
        <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-2">
          {[mealy, moore].map((mm, k) => {
            const st = k === 0 ? sMe : sMo;
            return (
              <div key={mm.kind} className="rounded-xl border border-line bg-bg/40 p-3">
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="font-semibold text-ink">{mm.kind === "mealy" ? t("Mealy") : t("Moore")}</span>
                  <span className="text-[12px] text-dim">{tf("{n} states", { n: mm.names.length })}</span>
                </div>
                <div className="flex justify-center" dir="ltr">
                  <StateDiagram m={mm} cur={st[n]} last={n > 0 ? { from: st[n - 1], x: xs[n - 1] } : undefined} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Output timing")}</div>
          <Wave rows={rows} slot={10} labelW={70} marks={xs.map((_, k) => k * S)} cursor={n * S} />
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">
          {t("Moore's output is a property of the state, so it changes only on a clock edge and lasts a full cycle — one cycle after the last pattern bit arrives. Mealy's output is a function of state and input: it rises during the final bit, one cycle earlier and with one fewer state, but it follows every change on x — notice the brief blip right after each edge, before x settles. Feed bits to extend the stream.")}
        </p>
      </Panel>
      <Panel title={t("The same machine in Verilog")} right={<Segmented value={view} onChange={setView} color={O} options={[{ value: "mealy", label: t("Mealy") }, { value: "moore", label: t("Moore") }]} />}>
        <pre className="overflow-x-auto rounded-lg bg-bg/60 p-3 font-mono text-[12px] leading-relaxed text-ink" dir="ltr">{verilog(m, pattern)}</pre>
        <p className={cn("mt-2 text-[12px] text-dim")}>{tf("Current state after {n} bits: {s}.", { n, s: m.names[states[n]] })}</p>
      </Panel>
    </div>
  );
}
