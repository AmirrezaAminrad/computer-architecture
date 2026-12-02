import { useMemo, useState } from "react";
import { Panel, Segmented, Stat, bin } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { nonRestoringDivide, restoringDivide } from "../../lib/numcodes";
import { cn } from "../../utils/cn";
import { RegBox } from "./Booth";
import { StepControls, useStepper } from "./Stepper";

const N = 5;
const C = "#22d3ee";
const aBits = (a: number) => bin(a & (2 ** (N + 1) - 1), N + 1);

export function Divide() {
  const { t, tf } = useLang();
  const [mode, setMode] = useState<"rest" | "non">("rest");
  const [x, setX] = useState(23);
  const [m, setM] = useState(5);
  const run = useMemo(() => (mode === "rest" ? restoringDivide(x, m, N) : nonRestoringDivide(x, m, N)), [mode, x, m]);
  const corrected = "corrected" in run && run.corrected === true;
  const total = N + (corrected ? 1 : 0);
  const s = useStepper(total, `${mode}${x}${m}`, 900);
  const cur = s.pos > 0 && s.pos <= N ? run.steps[s.pos - 1] : null;
  const A = s.pos === 0 ? 0 : s.pos <= N ? run.steps[s.pos - 1].a : run.remainder;
  const Q = s.pos === 0 ? x : run.steps[Math.min(s.pos, N) - 1].q;
  const done = s.pos >= total;

  const next = s.pos < N ? (mode === "rest" ? "sub" : (s.pos === 0 ? 0 : run.steps[s.pos - 1].a) < 0 ? "add" : "sub") : null;

  return (
    <Panel
      title={t("Unsigned division, one quotient bit per cycle")}
      right={<Segmented value={mode} onChange={setMode} color={C} options={[{ value: "rest", label: t("Restoring") }, { value: "non", label: t("Non-restoring") }]} />}
    >
      <div className="mb-4 flex flex-wrap items-center gap-4">
        {(
          [
            [t("Dividend Q"), x, setX, 0],
            [t("Divisor M"), m, setM, 1],
          ] as const
        ).map(([lab, val, set, lo], i) => (
          <label key={i} className="flex items-center gap-2 text-xs text-mute">
            {lab}
            <input
              type="number"
              min={lo}
              max={2 ** N - 1}
              value={val}
              onChange={(e) => set(Math.max(lo, Math.min(2 ** N - 1, Number(e.target.value) || lo)))}
              className="w-16 rounded-lg border border-line bg-bg/60 px-2 py-1 text-center font-mono text-xs text-ink outline-none focus:border-logic"
            />
          </label>
        ))}
        <span className="text-[13px] text-dim">{tf("{n}-bit operands; A has one extra bit for the sign.", { n: N })}</span>
      </div>

      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <RegBox label="A" bits={aBits(A)} color={C} note={String(A)} flash={!!cur} />
            <RegBox label="Q" bits={bin(Q, N)} color="#a78bfa" note={String(Q)} />
            <RegBox label="M" bits={bin(m, N)} color="#fbbf24" note={String(m)} />
          </div>
          <div className="min-h-[3.5rem] rounded-xl border border-line bg-bg/50 px-3.5 py-3 text-[13px] leading-relaxed text-mute">
            {done
              ? corrected
                ? t("A ended negative, so one last A ← A + M turns it into the true remainder.")
                : t("Done: the quotient is in Q, the remainder in A.")
              : s.pos === N && corrected
                ? t("Next: A is negative after the last cycle — add M once to correct the remainder.")
                : next === "sub"
                  ? mode === "rest"
                    ? t("Next: shift A‖Q left, then A ← A − M. If A goes negative, add M back (restore) and set Q₀ = 0; otherwise Q₀ = 1.")
                    : t("Next: A ≥ 0, so shift A‖Q left and subtract M. Q₀ = 1 if the new A ≥ 0.")
                  : t("Next: A < 0, so shift A‖Q left and add M instead of restoring. Q₀ = 1 if the new A ≥ 0.")}
          </div>
          <StepControls s={s} color={C} />
          <div className="grid grid-cols-2 gap-3">
            <Stat label={t("Quotient")} value={done ? run.quotient : "…"} sub={tf("{x} ÷ {m} = {q}", { x, m, q: Math.floor(x / m) })} color={done ? "#34d399" : undefined} />
            <Stat label={t("Remainder")} value={done ? run.remainder : "…"} sub={tf("{x} mod {m} = {r}", { x, m, r: x % m })} color={done ? "#34d399" : undefined} />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-bg/40 p-3.5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Trace — one row per cycle")}</div>
          <table className="w-full font-mono text-[11px]" dir="ltr">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-dim">
                <th className="py-1 pe-2 text-start font-semibold">#</th>
                <th className="py-1 pe-2 text-start font-semibold">shl A</th>
                <th className="py-1 pe-2 text-start font-semibold">±M</th>
                <th className="py-1 pe-2 text-start font-semibold">A</th>
                <th className="py-1 text-start font-semibold">Q</th>
              </tr>
            </thead>
            <tbody>
              {run.steps.map((st, i) => (
                <tr key={i} className={cn("border-t border-line/50", i === s.pos - 1 && "bg-white/[0.06]", i >= s.pos && "opacity-30")}>
                  <td className="py-1.5 pe-2 text-dim">{i + 1}</td>
                  <td className="py-1.5 pe-2 text-mute">{aBits(st.shifted)}</td>
                  <td className={cn("py-1.5 pe-2 font-bold", st.op === "sub" ? "text-bad" : "text-good")}>
                    {st.op === "sub" ? "−M" : "+M"} → {aBits(st.after)}
                    {st.restored && <span className="ms-1 text-[#fbbf24]">↺</span>}
                  </td>
                  <td className="py-1.5 pe-2 text-ink">{aBits(st.a)}</td>
                  <td className="py-1.5 text-mute">{bin(st.q, N)}</td>
                </tr>
              ))}
              {corrected && (
                <tr className={cn("border-t border-line/50", s.pos < total && "opacity-30")}>
                  <td className="py-1.5 pe-2 text-dim">✚</td>
                  <td className="py-1.5 pe-2 text-mute" />
                  <td className="py-1.5 pe-2 font-bold text-good">+M</td>
                  <td className="py-1.5 pe-2 text-ink">{aBits(run.remainder)}</td>
                  <td className="py-1.5 text-mute">{bin(run.quotient, N)}</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mt-2.5 text-[11px] leading-relaxed text-dim">
            {mode === "rest"
              ? t("↺ marks a restore: the subtraction went negative, so M was added straight back. That extra add is what non-restoring removes — a negative A is fixed by adding M in the next cycle instead, because 2(A + M) − M = 2A + M.")
              : t("No cycle ever restores; the sign of A just picks add or subtract for the next cycle. Exactly one add or subtract per bit, plus at most one correction at the end.")}
          </p>
        </div>
      </div>
    </Panel>
  );
}
