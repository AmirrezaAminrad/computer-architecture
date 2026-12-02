import { useMemo, useState } from "react";
import { Panel, Stat, bin } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { shiftAddMultiply } from "../../lib/numcodes";
import { cn } from "../../utils/cn";
import { RegBox } from "./Booth";
import { StepControls, useStepper } from "./Stepper";

const N = 4;
const C = "#22d3ee";

/** Unsigned shift-and-add multiplier: the paper-and-pencil method with one adder and a shifting accumulator. */
export function ShiftAdd() {
  const { t, tf } = useLang();
  const [b, setB] = useState(13);
  const [q, setQ] = useState(11);
  const { steps, product } = useMemo(() => shiftAddMultiply(b, q, N), [b, q]);
  const s = useStepper(N, `${b}${q}`, 900);
  const st = s.pos ? steps[s.pos - 1] : { c: 0, a: 0, q, q0: 0, added: false };
  const nextQ0 = s.pos < N ? (s.pos ? steps[s.pos - 1].q : q) & 1 : null;
  return (
    <Panel title={t("Shift-and-add — unsigned multiplication")}>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        {(
          [
            [t("B · multiplicand"), b, setB],
            [t("Q · multiplier"), q, setQ],
          ] as const
        ).map(([lab, val, set], i) => (
          <label key={i} className="flex items-center gap-2 text-xs text-mute">
            {lab}
            <input
              type="number"
              min={0}
              max={15}
              value={val}
              onChange={(e) => set(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
              className="w-16 rounded-lg border border-line bg-bg/60 px-2 py-1 text-center font-mono text-xs text-ink outline-none focus:border-logic"
            />
          </label>
        ))}
      </div>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-3">
          <div className="grid grid-cols-[auto_1fr_1fr] gap-3">
            <RegBox label="C" bits={String(st.c)} color="#fb7185" />
            <RegBox label="A" bits={bin(st.a, N)} color={C} flash={st.added} />
            <RegBox label="Q" bits={bin(st.q, N)} color="#a78bfa" />
          </div>
          <RegBox label="B" bits={bin(b, N)} color="#fbbf24" note={String(b)} />
          <div className="rounded-xl border border-line bg-bg/50 px-3.5 py-3 text-[13px] text-mute">
            {nextQ0 === null
              ? t("Done — 4 cycles. The 8-bit product is in A‖Q.")
              : nextQ0
                ? t("Next: Q₀ = 1 → C‖A ← A + B, then shift C‖A‖Q right.")
                : t("Next: Q₀ = 0 → skip the add, just shift C‖A‖Q right.")}
          </div>
          <StepControls s={s} color={C} />
          <Stat label={t("Product (A‖Q)")} value={s.pos >= N ? product : "…"} sub={tf("{b} × {q} = {p}", { b, q, p: b * q })} color={s.pos >= N ? "#34d399" : undefined} />
        </div>
        <div className="rounded-xl border border-line bg-bg/40 p-3.5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Trace — one row per cycle")}</div>
          <table className="w-full font-mono text-[12px]" dir="ltr">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-dim">
                <th className="py-1 pe-2 text-start">#</th>
                <th className="py-1 pe-2 text-start">Q₀</th>
                <th className="py-1 pe-2 text-start">op</th>
                <th className="py-1 pe-2 text-start">C</th>
                <th className="py-1 pe-2 text-start">A</th>
                <th className="py-1 text-start">Q</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((r, i) => (
                <tr key={i} className={cn("border-t border-line/50", i === s.pos - 1 && "bg-white/[0.06]", i >= s.pos && "opacity-30")}>
                  <td className="py-1.5 pe-2 text-dim">{i + 1}</td>
                  <td className="py-1.5 pe-2 text-mute">{r.q0}</td>
                  <td className={cn("py-1.5 pe-2 font-bold", r.added ? "text-good" : "text-dim")}>{r.added ? "+B, shr" : "shr"}</td>
                  <td className="py-1.5 pe-2 text-mute">{r.c}</td>
                  <td className="py-1.5 pe-2 text-ink">{bin(r.a, N)}</td>
                  <td className="py-1.5 text-mute">{bin(r.q, N)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2.5 text-[11px] leading-relaxed text-dim">
            {t("Instead of shifting B left as on paper, the hardware shifts the partial product right: the low product bits drop into Q as the multiplier bits leave it, so one n-bit adder and one double-length register do the whole job. C catches the adder's carry so nothing is lost in the shift.")}
          </p>
        </div>
      </div>
    </Panel>
  );
}
