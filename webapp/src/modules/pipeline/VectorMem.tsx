import { useState } from "react";
import { Panel, Segmented, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { interleave } from "../../lib/pipe-ext";
import { cn } from "../../utils/cn";

const G = "#34d399";
const MOD_COL = ["#38bdf8", "#a78bfa", "#fbbf24", "#fb7185", "#34d399", "#f472b6", "#22d3ee", "#a3e635"];

export function VectorMem() {
  const { t, tf } = useLang();
  const [m, setM] = useState(4);
  const [cyc, setCyc] = useState(4);
  const [stride, setStride] = useState(1);
  const n = 12;
  const addrs = Array.from({ length: n }, (_, i) => i * stride);
  const acc = interleave(addrs, m, cyc);
  const total = acc[acc.length - 1].end;
  const cols = Math.max(total, n + cyc);
  const single = n * cyc;

  return (
    <div className="space-y-5">
      <Panel title={t("Interleaved memory: one word per clock")} bodyClassName="grid items-start grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Memory modules")}</div>
            <Segmented value={m} onChange={setM} color={G} options={[2, 4, 8].map((v) => ({ value: v, label: String(v) }))} />
          </div>
          <Slider label={t("Module cycle (clocks per access)")} value={cyc} min={1} max={8} onChange={setCyc} color={G} />
          <Slider label={t("Stride between elements")} value={stride} min={1} max={8} onChange={setStride} color={G} />
          <p className="text-xs leading-relaxed text-mute">
            {tf("Low-order interleaving: module = address mod {m}. Each module has its own address and data register, so while one is busy the next request can start in another.", { m })}
          </p>
        </div>
        <div className="space-y-3">
          <div className="overflow-x-auto" dir="ltr">
            <table className="border-separate border-spacing-[2px] font-mono text-[10px]">
              <thead>
                <tr>
                  <th />
                  {Array.from({ length: cols }, (_, c) => <th key={c} className="w-6 text-center font-normal text-dim">{c + 1}</th>)}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: m }, (_, mod) => (
                  <tr key={mod}>
                    <td className="pe-2 text-end text-[11px] text-mute">M{mod}</td>
                    {Array.from({ length: cols }, (_, c) => {
                      const a = acc.find((x) => x.module === mod && c >= x.start && c < x.end);
                      return (
                        <td key={c} className={cn("h-6 w-6 rounded text-center", !a && "bg-line/30")} style={a ? { background: MOD_COL[mod] + "33", color: MOD_COL[mod], border: `1px solid ${MOD_COL[mod]}77` } : undefined}>
                          {a && c === a.start ? a.addr : ""}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label={t("Interleaved")} value={tf("{n} clocks", { n: total })} color={G} sub={tf("{n} words", { n })} />
            <Stat label={t("One module")} value={tf("{n} clocks", { n: single })} sub={`n · ${cyc}`} />
            <Stat label={t("Speedup")} value={<span dir="ltr">{`${(single / total).toFixed(2)}×`}</span>} color={G} sub={stride % m === 0 ? t("every access hits one module") : t("accesses overlap")} />
          </div>
          <p className="text-xs leading-relaxed text-mute">
            {t("With stride 1 and at least as many modules as clocks per access, a new word arrives every clock after the first, which is what a vector pipeline needs to stay busy. A stride that is a multiple of the module count sends every access to the same module and the advantage disappears.")}
          </p>
        </div>
      </Panel>
      <Panel title={t("A vector instruction")} bodyClassName="grid items-start grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-semibold text-mute">{t("Scalar loop: C(I) = A(I) + B(I), I = 1…100")}</div>
          <pre className="rounded-xl border border-line bg-bg/50 p-3 font-mono text-[11px] leading-5 text-ink" dir="ltr">{`      Initialize I = 0
20    Read A(I)
      Read B(I)
      Store C(I) = A(I) + B(I)
      Increment I = I + 1
      If I ≤ 100 go to 20`}</pre>
          <p className="mt-1 text-[11px] text-dim">{t("about 5 instructions × 100 passes, most of them bookkeeping")}</p>
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold text-mute">{t("One vector instruction")}</div>
          <div className="grid grid-cols-5 overflow-hidden rounded-xl border border-line text-center font-mono text-[11px]" dir="ltr">
            {[["op", "ADD"], ["base A", "A"], ["base B", "B"], ["base C", "C"], ["length", "100"]].map(([k, v]) => (
              <div key={k} className="border-e border-line py-2 last:border-e-0">
                <div className="text-[9px] uppercase text-dim">{k}</div>
                <div className="text-sm text-pipe">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-mute">
            {t("C(1:100) = A(1:100) + B(1:100) is fetched and decoded once. The operands then stream from interleaved memory through a pipelined adder, one result per clock, with no loop counter or branch at all.")}
          </p>
        </div>
      </Panel>
    </div>
  );
}
