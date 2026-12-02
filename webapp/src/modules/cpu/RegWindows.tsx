import { useState } from "react";
import { Button, Panel, Slider, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

const C = "#a78bfa";
const PROCS = ["A", "B", "C", "D", "E", "F", "G", "H"];

const ROWS: [string, string, string][] = [
  ["Instructions", "many (often 100–250), some rarely used", "relatively few, simple"],
  ["Addressing modes", "many (5–20)", "few"],
  ["Instruction length", "variable", "fixed, easy to decode"],
  ["Memory operands", "most instructions may use memory", "only LOAD and STORE"],
  ["Cycles per instruction", "several", "about one, thanks to the pipeline"],
  ["Control unit", "often microprogrammed", "hardwired"],
  ["Registers", "few", "many, often in overlapped windows"],
];

function Compare() {
  const { t } = useLang();
  return (
    <Panel title={t("CISC and RISC side by side")} bodyClassName="p-0 sm:p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-widest text-dim">
              <th className="px-4 py-2 text-start font-semibold" />
              <th className="px-4 py-2 text-start font-semibold">CISC</th>
              <th className="px-4 py-2 text-start font-semibold">RISC</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([k, c, r]) => (
              <tr key={k} className="border-b border-line/50 last:border-0">
                <td className="px-4 py-1.5 font-semibold text-ink">{t(k)}</td>
                <td className="px-4 py-1.5 text-mute">{t(c)}</td>
                <td className="px-4 py-1.5 text-mute">{t(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function Windows() {
  const { t, tf } = useLang();
  const [G, setG] = useState(10);
  const [L, setL] = useState(10);
  const [Cm, setC] = useState(6);
  const [W, setW] = useState(4);
  const [depth, setDepth] = useState(0); // 0 = A is running
  const ring = W * (L + Cm);
  const total = ring + G;
  const size = L + 2 * Cm + G;
  const cwp = depth % W;
  const spilled = Math.max(0, depth - (W - 1));
  const base = cwp * (L + Cm);
  // role of each physical windowed register for the current window (and its caller)
  const role = (p: number): "in" | "local" | "out" | "caller" | null => {
    const off = (p - base + ring) % ring;
    if (off < Cm) return "in";
    if (off < Cm + L) return "local";
    if (off < 2 * Cm + L) return "out";
    if (depth > 0 && (p - (base - (L + Cm)) + ring) % ring < Cm + L) return "caller";
    return null;
  };
  const COL = { in: "#38bdf8", local: C, out: "#34d399", caller: "#62709b" };
  const phys = (off: number) => G + ((base + off) % ring);
  const range = (lo: number, n: number) => `R${lo}–R${lo + n - 1}`;
  const prange = (off: number, n: number) => {
    const a = phys(off), b = phys(off + n - 1);
    return b >= a ? `P${a}–P${b}` : `P${a}…P${b}`;
  };

  return (
    <Panel title={t("Overlapped register windows")} right={<Tag color={C}>{tf("{n} registers in all", { n: total })}</Tag>} bodyClassName="space-y-4">
      <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
        <div className="space-y-2.5">
          <Slider label={t("G: global registers")} value={G} min={0} max={16} onChange={setG} color={C} />
          <Slider label={t("L: local registers per window")} value={L} min={2} max={16} onChange={setL} color={C} />
          <Slider label={t("C: registers shared by neighbours")} value={Cm} min={1} max={10} onChange={setC} color={C} />
          <Slider label={t("W: windows")} value={W} min={2} max={8} onChange={(v) => { setW(v); setDepth(0); }} color={C} />
          <div className="rounded-lg border border-line bg-bg/50 p-2 font-mono text-[11px] text-mute" dir="ltr">
            <div>window = L + 2C + G = {size}</div>
            <div>total = (L + C)·W + G = {total}</div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" color={C} onClick={() => setDepth(depth + 1)} disabled={depth >= PROCS.length - 1}>
              {tf("{a} calls {b}", { a: PROCS[depth], b: PROCS[depth + 1] ?? "?" })}
            </Button>
            <Button onClick={() => setDepth(depth - 1)} disabled={depth === 0}>{tf("return to {a}", { a: PROCS[depth - 1] ?? "?" })}</Button>
            <Tag color={C}>CWP = {cwp}</Tag>
            {spilled > 0 && <Tag color="#fb7185">{tf("{n} window(s) spilled to memory", { n: spilled })}</Tag>}
          </div>
          <div className="flex items-center gap-1 font-mono text-xs" dir="ltr">
            {PROCS.slice(0, depth + 1).map((p, i) => (
              <span key={p} className="flex items-center gap-1">
                {i > 0 && <span className="text-dim">→</span>}
                <span className={cn("rounded border px-1.5", i === depth ? "border-cpu text-ink" : "border-line text-dim")}>{p}</span>
              </span>
            ))}
          </div>
          {/* the windowed part of the register file as a circular strip */}
          <div className="flex flex-wrap gap-[2px]" dir="ltr">
            {Array.from({ length: ring }, (_, i) => {
              const r = role(i);
              return (
                <span
                  key={i}
                  title={`P${G + i}`}
                  className="h-5 w-3 rounded-[2px] transition-colors duration-300"
                  style={{ background: r ? COL[r] + (r === "caller" ? "55" : "cc") : "#1a2547" }}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-mute">
            {(["in", "local", "out", "caller"] as const).map((k) => (
              <span key={k} className="flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: COL[k] }} />
                {t({ in: "shared with caller", local: "local", out: "shared with callee", caller: "caller's window" }[k])}
              </span>
            ))}
          </div>
          <table className="w-full font-mono text-[11px]" dir="ltr">
            <tbody>
              {[
                [range(0, G), G ? `P0–P${G - 1}` : "—", t("globals: every procedure sees them")],
                [range(G, Cm), prange(0, Cm), t("parameters from the caller")],
                [range(G + Cm, L), prange(Cm, L), t("local variables")],
                [range(G + Cm + L, Cm), prange(Cm + L, Cm), t("parameters for the callee")],
              ].map(([l, p, what], i) => (
                <tr key={i} className="border-b border-line/40 last:border-0">
                  <td className="py-1 pe-3 text-ink">{l}</td>
                  <td className="py-1 pe-3 text-cpu">{p}</td>
                  <td className="py-1 font-sans text-mute" dir="auto">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-mute">
        {t("A call only moves the current-window pointer: the caller's outgoing registers become the callee's incoming ones, so parameters are passed without copying anything. With W windows the chain can be W − 1 calls deep before the oldest window has to be saved to memory.")}
      </p>
    </Panel>
  );
}

export function RegWindows() {
  return (
    <div className="space-y-5">
      <Compare />
      <Windows />
    </div>
  );
}
