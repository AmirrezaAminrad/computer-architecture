import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Slider, Switch } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";
import { RegBox } from "../logic/Booth";
import { StepControls, useStepper } from "../logic/Stepper";
import { Wave } from "./Wave";

const O = "#fb923c";
const s4 = (q: number[]) => q.join("");

/* ── Ring & Johnson counters, lock-out and self-correction ── */

type Kind = "ring" | "johnson";

/** q[0] is the first stage; every clock shifts q[i] → q[i+1] and feeds D₀ back. */
function nextState(q: number[], kind: Kind, fix: boolean): number[] {
  if (kind === "ring") return [fix ? 1 - (q[0] | q[1] | q[2]) : q[3], q[0], q[1], q[2]];
  return [1 - q[3], q[0], fix ? q[1] & (q[0] | q[2]) : q[1], q[2]];
}

function mainCycle(kind: Kind) {
  let q = kind === "ring" ? [1, 0, 0, 0] : [0, 0, 0, 0];
  const out: string[] = [];
  while (!out.includes(s4(q))) {
    out.push(s4(q));
    q = nextState(q, kind, false);
  }
  return out;
}

export function RingJohnson() {
  const { t, tf } = useLang();
  const [kind, setKind] = useState<Kind>("johnson");
  const [fix, setFix] = useState(false);
  const [q, setQ] = useState([0, 0, 0, 0]);
  const cycle = useMemo(() => mainCycle(kind), [kind]);
  const valid = cycle.includes(s4(q));
  // where does this state lead? follow until we revisit a state
  const path = useMemo(() => {
    const seen: string[] = [];
    let x = q;
    while (!seen.includes(s4(x)) && seen.length < 20) {
      seen.push(s4(x));
      x = nextState(x, kind, fix);
    }
    return { seen, loopsTo: s4(x) };
  }, [q, kind, fix]);
  const reaches = path.seen.some((s) => cycle.includes(s)) || cycle.includes(path.loopsTo);
  const switchKind = (k: Kind) => {
    setKind(k);
    setQ(k === "ring" ? [1, 0, 0, 0] : [0, 0, 0, 0]);
  };
  return (
    <Panel
      title={t("Ring and Johnson (twisted-ring) counters")}
      right={<Segmented value={kind} onChange={switchKind} color={O} options={[{ value: "ring", label: t("Ring") }, { value: "johnson", label: t("Johnson") }]} />}
    >
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2" dir="ltr">
            {q.map((b, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setQ(q.map((x, j) => (j === i ? 1 - x : x)))}
                className={cn("flex h-14 w-14 flex-col items-center justify-center rounded-xl border font-mono active:scale-95", b ? "border-[#fb923c] bg-[#fb923c]/15 text-[#fb923c]" : "border-line bg-raised text-dim")}
              >
                <span className="text-[10px] text-dim">Q{i}</span>
                <span className="text-xl font-bold">{b}</span>
              </button>
            ))}
            <span className="ms-1 font-mono text-xs text-dim">{kind === "ring" ? (fix ? "D₀ = (Q₀+Q₁+Q₂)′" : "D₀ = Q₃") : fix ? "D₀ = Q₃′, D₂ = Q₁(Q₀+Q₂)" : "D₀ = Q₃′"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" color={O} onClick={() => setQ(nextState(q, kind, fix))}>{t("CLK ↑ (pulse)")}</Button>
            <Switch on={fix} onChange={setFix} label={t("Self-correcting feedback")} color={O} />
          </div>
          <div className={cn("rounded-lg px-3 py-2 text-[13px] font-semibold", valid ? "bg-good/10 text-good" : reaches ? "bg-[#fbbf24]/10 text-[#fbbf24]" : "bg-bad/10 text-bad")}>
            {valid
              ? t("A valid state — part of the counting sequence.")
              : reaches
                ? t("An unused state, but the feedback steers it back into the valid sequence within a few clocks.")
                : t("Lock-out: this unused state circles among other unused states forever and never returns to the sequence.")}
          </div>
          <div className="font-mono text-[12px] text-dim" dir="ltr">
            {path.seen.join(" → ")} → {path.loopsTo}
          </div>
        </div>
        <div>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{tf("Counting sequence — {n} states", { n: cycle.length })}</div>
          <div className="flex flex-wrap gap-1.5 font-mono text-sm" dir="ltr">
            {cycle.map((s) => (
              <span key={s} className={cn("rounded-md border px-2 py-1", s === s4(q) ? "border-[#fb923c] bg-[#fb923c]/15 text-ink" : "border-line text-dim")}>{s}</span>
            ))}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-mute">
            {kind === "ring"
              ? t("A ring counter circulates a single 1: n flip-flops give n states, already decoded — each output is one timing signal. It wastes states (4 of 16 used) and a power-up glitch into, say, 1100 or 0000 stays wrong forever unless the feedback is made self-correcting.")
              : t("Feeding back Q′ instead of Q doubles the sequence: n flip-flops give 2n states, and each state is decoded by a single 2-input AND gate. 8 of the 16 states are unused and form a second loop — click 0100 to fall into it, then turn on the corrected feedback.")}
          </p>
        </div>
      </div>
    </Panel>
  );
}

/* ── Frequency division with a loadable synchronous counter ── */

export function FreqDivider() {
  const { t, tf } = useLang();
  const [N, setN] = useState(6);
  const L = 16 - N;
  const clocks = 24;
  const slot = 2;
  const vals: number[] = [];
  let c = L;
  for (let k = 0; k < clocks; k++) {
    vals.push(c);
    c = c === 15 ? L : c + 1;
  }
  // outputs change on the rising edge, i.e. half a clock after the slot pair starts
  const at = (fn: (v: number) => number) => [fn(vals[vals.length - 1]), ...vals.flatMap((v) => [fn(v), fn(v)])].slice(0, clocks * 2);
  const rows = [
    { label: "CLK", values: vals.flatMap(() => [0, 1]), color: "#98a4cb" },
    ...[0, 1, 2, 3].map((i) => ({ label: `Q${i}`, values: at((v) => (v >> i) & 1) })),
    { label: "CO", values: at((v) => (v === 15 ? 1 : 0)), color: O },
  ];
  return (
    <Panel title={t("Frequency division — a counter as a clock divider")}>
      <div className="mb-3 grid gap-4 sm:grid-cols-[minmax(0,16rem)_1fr]">
        <Slider label={t("Divide by N")} value={N} min={2} max={16} onChange={setN} color={O} />
        <p className="text-[13px] leading-relaxed text-mute">
          {N === 16
            ? t("N = 16: the counter runs freely. Each Q is a square wave at half the frequency of the one before — f/2, f/4, f/8, f/16.")
            : tf("Carry-out CO = 1 at 1111 drives LOAD, so the next edge loads {l} instead of rolling over to 0000. The counter cycles through {n} states and CO pulses once every {n} clocks: f/{n}.", { l: L.toString(2).padStart(4, "0"), n: N })}
        </p>
      </div>
      <Wave rows={rows} slot={slot * 6} marks={vals.map((_, k) => k * 2 + 1)} />
      <p className="mt-2 text-[12px] leading-relaxed text-dim">
        {t("Synchronous binary counter: every flip-flop shares the clock and toggles when all lower bits are 1 (Tᵢ = EN·Q₀Q₁…Qᵢ₋₁), so all outputs change together on the edge — no ripple skew. LOAD overrides counting with the parallel inputs.")}
      </p>
    </Panel>
  );
}

/* ── Serial adder: two shift registers, one full adder, one carry flip-flop ── */

export function SerialAdder() {
  const { t, ts, tf } = useLang();
  const [a0, setA0] = useState(0b0111);
  const [b0, setB0] = useState(0b0110);
  const steps = useMemo(() => {
    let A = a0;
    let B = b0;
    let cq = 0;
    const out = [{ A, B, cq, x: 0, y: 0, s: 0 }];
    for (let k = 0; k < 4; k++) {
      const x = A & 1;
      const y = B & 1;
      const s = x ^ y ^ cq;
      const co = (x & y) | (x & cq) | (y & cq);
      A = (A >> 1) | (s << 3); // sum shifts into A from the left
      B = B >> 1;
      cq = co;
      out.push({ A, B, cq, x, y, s });
    }
    return out;
  }, [a0, b0]);
  const st = useStepper(4, `${a0}${b0}`, 900);
  const cur = steps[st.pos];
  const xa = steps[st.pos].A & 1;
  const yb = steps[st.pos].B & 1;
  return (
    <Panel title={t("Serial adder — one full adder, four clocks")}>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {(
          [
            ["A", a0, setA0],
            ["B", b0, setB0],
          ] as const
        ).map(([lab, v, set]) => (
          <label key={lab} className="flex items-center gap-2 font-mono text-xs text-mute">
            {lab}
            <input type="number" min={0} max={15} value={v} onChange={(e) => set(Math.max(0, Math.min(15, Number(e.target.value) || 0)))} className="w-14 rounded-lg border border-line bg-bg/60 px-2 py-1 text-center text-ink outline-none focus:border-[#fb923c]" />
          </label>
        ))}
      </div>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <RegBox label={ts("A (sum shifts in)")} bits={cur.A.toString(2).padStart(4, "0")} color={O} note={String(cur.A)} />
            <RegBox label="B" bits={cur.B.toString(2).padStart(4, "0")} color="#a78bfa" note={String(cur.B)} />
          </div>
          <div className="grid grid-cols-3 gap-3 font-mono text-sm" dir="ltr">
            {[
              ["x = A₀", st.pos < 4 ? xa : "—"],
              ["y = B₀", st.pos < 4 ? yb : "—"],
              ["Q (carry)", cur.cq],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-xl border border-line bg-bg/50 px-3 py-2 text-center">
                <div className="text-[10px] text-dim">{k}</div>
                <div className="text-lg font-bold text-ink">{v}</div>
              </div>
            ))}
          </div>
          <StepControls s={st} color={O} />
          <div className="text-[13px] text-mute">
            {st.pos < 4
              ? tf("Next clock: S = x ⊕ y ⊕ Q = {s} shifts into A, the carry {c} is stored in Q.", { s: steps[st.pos + 1].s, c: steps[st.pos + 1].cq })
              : tf("Done: A = {a} = {x} + {y} (mod 16), final carry Q = {c}.", { a: cur.A, x: a0, y: b0, c: cur.cq })}
          </div>
        </div>
        <p className="text-[13px] leading-relaxed text-mute">
          {t("A parallel adder needs n full adders; the serial adder reuses one, feeding it a bit pair per clock from the right ends of two shift registers. The D flip-flop holds the carry for the next bit pair, and the sum bits shift into the space A frees up. It is n times slower but its hardware does not grow with the word length.")}
        </p>
      </div>
    </Panel>
  );
}
