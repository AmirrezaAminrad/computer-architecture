import { useState } from "react";
import { Button, Panel, Segmented, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import {
  BR,
  BR_MEANING,
  CD,
  CD_MEANING,
  F1,
  F2,
  F3,
  MICROPROGRAM,
  MICRO_DEMO,
  MICRO_RTL,
  bits,
  disasmMacro,
  microAt,
  microInstruction,
  microReset,
  microStep,
  type MicroCpu,
  type MicroTick,
} from "../../lib/cpu-micro";
import { cn } from "../../utils/cn";

/* Mano's microprogrammed control (ch. 7): control memory, CAR/SBR, 20-bit microinstructions. */

const C = "#a78bfa";
const FIELD = [
  { name: "F1", w: 3, color: "#38bdf8" },
  { name: "F2", w: 3, color: "#34d399" },
  { name: "F3", w: 3, color: "#fbbf24" },
  { name: "CD", w: 2, color: "#fb7185" },
  { name: "BR", w: 2, color: "#f472b6" },
  { name: "AD", w: 7, color: "#a78bfa" },
];
const h = (n: number, d = 3) => n.toString(16).toUpperCase().padStart(d, "0");

export function Microprogram() {
  const { t, tf } = useLang();
  const [s, setS] = useState<MicroCpu>(() => microReset(MICRO_DEMO.mem));
  const [log, setLog] = useState<MicroTick[]>([]);
  const [view, setView] = useState<"sym" | "bin">("sym");
  const done = s.PC >= MICRO_DEMO.length && s.CAR === 64;
  const cur = microAt(s.CAR)!;
  const last = log[log.length - 1];

  const one = () => {
    const r = microStep(s);
    setS(r.next);
    setLog((l) => [...l.slice(-11), r.tick]);
  };
  const instr = () => {
    const r = microInstruction(s);
    setS(r.next);
    setLog((l) => [...l, ...r.ticks].slice(-12));
  };
  const reset = () => {
    setS(microReset(MICRO_DEMO.mem));
    setLog([]);
  };

  // field-by-field decode of the microinstruction CAR points at
  const fieldVals = [cur.f[0], cur.f[1], cur.f[2], cur.cd, cur.br, cur.ad];
  const fieldText = [
    F1[cur.f[0]], F2[cur.f[1]], F3[cur.f[2]], CD[cur.cd], BR[cur.br], cur.adSym || "—",
  ];
  const condVal = [1, (s.DR >> 15) & 1, (s.AC >> 15) & 1, s.AC === 0 ? 1 : 0];

  return (
    <div className="space-y-5">
      <div className="grid items-start grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel
          title={t("Control memory (128 × 20)")}
          right={<Segmented value={view} onChange={setView} color={C} options={[{ value: "sym", label: t("symbolic") }, { value: "bin", label: t("binary") }]} />}
          bodyClassName="p-2 sm:p-3"
        >
          <div className="overflow-x-auto" dir="ltr">
            <table className="w-full min-w-[480px] font-mono text-[11px]">
              <thead className="text-[10px] uppercase tracking-widest text-dim">
                <tr>
                  <th className="px-1.5 py-1 text-start">addr</th>
                  <th className="px-1.5 py-1 text-start">label</th>
                  {view === "sym" ? (
                    <>
                      <th className="px-1.5 py-1 text-start">micro-ops</th>
                      <th className="px-1.5 py-1 text-start">CD</th>
                      <th className="px-1.5 py-1 text-start">BR</th>
                      <th className="px-1.5 py-1 text-start">AD</th>
                    </>
                  ) : (
                    <th className="px-1.5 py-1 text-start">F1 F2 F3 CD BR AD</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {MICROPROGRAM.map((m) => {
                  const here = m.addr === s.CAR;
                  const ret = m.addr === s.SBR && s.SBR !== 0;
                  return (
                    <tr key={m.addr} className={cn("border-t border-line/30 transition-colors", here && "bg-cpu/20", m.label && "border-line")}>
                      <td className="px-1.5 py-0.5 text-dim">
                        {here ? <span className="text-cpu">CAR▸</span> : ret ? <span className="text-pink-400">SBR▸</span> : ""} {m.addr}
                      </td>
                      <td className="px-1.5 py-0.5 font-bold text-cpu">{m.label ?? ""}</td>
                      {view === "sym" ? (
                        <>
                          <td className={cn("px-1.5 py-0.5", here ? "text-ink" : "text-mute")}>{m.ops.join(", ")}</td>
                          <td className="px-1.5 py-0.5 text-mute">{CD[m.cd]}</td>
                          <td className="px-1.5 py-0.5 text-mute">{BR[m.br]}</td>
                          <td className="px-1.5 py-0.5 text-mute">{m.adSym || "—"}</td>
                        </>
                      ) : (
                        <td className="px-1.5 py-0.5">
                          {FIELD.map((f, k) => {
                            const off = FIELD.slice(0, k).reduce((a, x) => a + x.w, 0);
                            return (
                              <span key={f.name} className="me-1.5" style={{ color: f.color }}>
                                {bits(m.word, 20).slice(off, off + f.w)}
                              </span>
                            );
                          })}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title={t("Sequencer")} right={<Tag color={C}>{tf("{n} microinstructions", { n: s.micro })}</Tag>} bodyClassName="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" color={C} onClick={one} disabled={done}>{t("Microstep ▸")}</Button>
              <Button onClick={instr} disabled={done}>{t("Instruction »")}</Button>
              <Button variant="ghost" onClick={reset}>{t("↺ Reset")}</Button>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-xs" dir="ltr">
              {[
                ["CAR", s.CAR.toString(2).padStart(7, "0")],
                ["SBR", s.SBR.toString(2).padStart(7, "0")],
                ["PC", h(s.PC)],
                ["AR", h(s.AR)],
                ["DR", h(s.DR, 4)],
                ["AC", h(s.AC, 4)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-line bg-bg/40 px-2 py-1">
                  <div className="font-bold text-cpu">{k}</div>
                  <div className="text-ink">{v}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]" dir="ltr">
              {CD.map((c, i) => (
                <span key={c} className={cn("rounded border px-1.5 py-0.5", condVal[i] ? "border-good/60 text-good" : "border-line text-dim", cur.cd === i && "ring-1 ring-cpu")}>
                  {c}={condVal[i]}
                </span>
              ))}
            </div>
            {/* current microinstruction, field by field */}
            <div className="grid grid-cols-6 gap-1 text-center" dir="ltr">
              {FIELD.map((f, k) => (
                <div key={f.name} className="rounded-md border px-1 py-1" style={{ borderColor: f.color + "66", background: f.color + "12" }}>
                  <div className="text-[9px] font-bold" style={{ color: f.color }}>{f.name}</div>
                  <div className="font-mono text-[11px] text-ink">{fieldVals[k].toString(2).padStart(f.w, "0")}</div>
                  <div className="truncate font-mono text-[9px] text-mute">{fieldText[k]}</div>
                </div>
              ))}
            </div>
            <div className="space-y-0.5 rounded-lg border border-line bg-bg/50 px-3 py-2 font-mono text-[11px]" dir="ltr">
              {cur.ops.filter((o) => o !== "NOP").map((o) => <div key={o} className="text-ink">{MICRO_RTL[o]}</div>)}
              <div className="text-dim">{CD[cur.cd]} = <bdi>{t(CD_MEANING[cur.cd])}</bdi> · {BR[cur.br]}: {BR_MEANING[cur.br]}</div>
            </div>
          </Panel>

          <Panel title={t("Macro program in memory")} bodyClassName="p-2 sm:p-3">
            <table className="w-full font-mono text-[11px]" dir="ltr">
              <tbody>
                {Array.from({ length: MICRO_DEMO.length }, (_, i) => (
                  <tr key={i} className={cn(i === s.PC && "bg-white/5")}>
                    <td className="w-8 text-sky-400">{i === s.PC ? "PC▸" : ""}</td>
                    <td className="w-10 text-dim">{h(i)}</td>
                    <td className="w-12 text-mute">{h(s.mem[i], 4)}</td>
                    <td className="text-ink">{disasmMacro(s.mem[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]" dir="ltr">
              {MICRO_DEMO.data.map((a) => (
                <span key={a} className="rounded border border-line px-1.5 py-0.5 text-mute">
                  M[{h(a)}]=<span className="text-ink">{h(s.mem[a], 4)}</span>
                </span>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <Panel title={t("Microinstructions executed")} bodyClassName="p-0 sm:p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] font-mono text-xs" dir="ltr">
            <tbody>
              {log.length === 0 && (
                <tr>
                  <td className="px-4 py-2.5 font-sans text-dim" dir="auto">
                    {t("CAR starts at 64 (FETCH). Three microinstructions fetch the macro instruction; MAP then jumps to its routine at 4 × opcode. CALL and RET use SBR to share the INDRCT routine.")}
                  </td>
                </tr>
              )}
              {log.map((x, i) => (
                <tr key={i} className={cn("border-b border-line/40 last:border-0", i === log.length - 1 && "bg-cpu/10")}>
                  <td className="w-14 px-3 py-1 text-dim">{x.car}</td>
                  <td className="w-20 px-2 py-1 font-bold text-cpu">{x.instr.label ?? ""}</td>
                  <td className="px-2 py-1 text-ink">{x.rtl.join(", ") || "—"}</td>
                  <td className="px-2 py-1 text-end text-mute">{x.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {done && last && <p className="text-xs text-dim">{t("End of the demo program: every routine ran at least once.")}</p>}
    </div>
  );
}
