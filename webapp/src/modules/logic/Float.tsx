import { useState } from "react";
import { Button, Callout, Panel, Segmented, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { HALF, SINGLE, decodeFloat, encodeFloat, type FloatFmt } from "../../lib/numcodes";
import { cn } from "../../utils/cn";

const COL = { s: "#fb7185", e: "#fbbf24", f: "#22d3ee" };

function fmtValue(v: number) {
  if (Number.isNaN(v)) return "NaN";
  if (!Number.isFinite(v)) return v > 0 ? "+∞" : "−∞";
  if (Object.is(v, -0)) return "−0";
  const a = Math.abs(v);
  return a !== 0 && (a < 1e-4 || a >= 1e7) ? v.toExponential(8).replace(/\.?0+e/, "e") : String(Number(v.toPrecision(10)));
}

export function Float() {
  const { t, ts, tf } = useLang();
  const [fmtKey, setFmtKey] = useState<"half" | "single">("half");
  const fmt: FloatFmt = fmtKey === "half" ? HALF : SINGLE;
  const [bits, setBits] = useState(encodeFloat(-6.75, HALF));
  const [entry, setEntry] = useState("-6.75");
  const total = 1 + fmt.e + fmt.f;
  const d = decodeFloat(bits, fmt);

  const encode = (s: string, f = fmt) => {
    setEntry(s);
    const x = s.trim().toLowerCase();
    const v = x === "nan" ? NaN : x === "inf" || x === "+inf" ? Infinity : x === "-inf" ? -Infinity : Number(x);
    if (x !== "" && (!Number.isNaN(v) || x === "nan")) setBits(encodeFloat(v, f));
  };
  const switchFmt = (k: "half" | "single") => {
    setFmtKey(k);
    const f = k === "half" ? HALF : SINGLE;
    setBits(encodeFloat(d.value, f));
  };
  const toggle = (i: number) => setBits(Math.floor(bits / 2 ** i) % 2 ? bits - 2 ** i : bits + 2 ** i);

  const entered = Number(entry);
  const err = Number.isFinite(entered) && Number.isFinite(d.value) && entered !== 0 ? Math.abs(d.value - entered) / Math.abs(entered) : 0;
  const bias = d.bias;
  const presets: [string, number][] = [
    ["1", encodeFloat(1, fmt)],
    ["0.1", encodeFloat(0.1, fmt)],
    ["+0", 0],
    ["−0", 2 ** (total - 1)],
    [ts("max"), encodeFloat(fmtKey === "half" ? 65504 : 3.4028234663852886e38, fmt)],
    [ts("min normal"), 2 ** fmt.f],
    [ts("min subnormal"), 1],
    ["+∞", (2 ** fmt.e - 1) * 2 ** fmt.f],
    ["NaN", (2 ** fmt.e - 1) * 2 ** fmt.f + 2 ** (fmt.f - 1)],
  ];

  const fracStr = d.frac.toString(2).padStart(fmt.f, "0");
  const lead = d.kind === "normal" ? "1" : "0";
  const kindLabel = {
    zero: t("zero (exponent and fraction all 0)"),
    subnormal: t("subnormal — exponent field 0, no hidden 1, exponent fixed at 1 − bias"),
    normal: t("normal — hidden leading 1"),
    inf: t("infinity (exponent all 1s, fraction 0)"),
    nan: t("NaN — not a number (exponent all 1s, fraction ≠ 0)"),
  }[d.kind];

  return (
    <Panel
      title={t("IEEE-754 bit editor")}
      right={<Segmented value={fmtKey} onChange={switchFmt} color={COL.f} options={[{ value: "half", label: t("half · 16-bit") }, { value: "single", label: t("single · 32-bit") }]} />}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-mute">
          {t("Decimal")}
          <input
            dir="ltr"
            value={entry}
            onChange={(e) => encode(e.target.value)}
            className="w-36 rounded-lg border border-line bg-bg/60 px-2 py-1 font-mono text-ink outline-none focus:border-logic"
          />
        </label>
        {presets.map(([lab, b]) => (
          <Button key={lab} className="!px-2 !py-1 !text-xs" active={b === bits} onClick={() => { setBits(b); setEntry(fmtValue(decodeFloat(b, fmt).value)); }}>
            {lab}
          </Button>
        ))}
      </div>

      <div dir="ltr" className="overflow-x-auto pb-1">
        <div className="flex gap-[3px]">
          {Array.from({ length: total }, (_, k) => {
            const i = total - 1 - k;
            const b = Math.floor(bits / 2 ** i) % 2;
            const field = i === total - 1 ? "s" : i >= fmt.f ? "e" : "f";
            const c = COL[field];
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggle(i)}
                className={cn("flex h-10 shrink-0 items-center justify-center rounded border font-mono text-sm font-bold active:scale-90", fmtKey === "half" ? "w-8" : "w-[22px]", (field === "e" && i === fmt.f) || field === "s" ? "me-1.5" : "")}
                style={{ borderColor: b ? c : "#223052", background: b ? c + "26" : "#111a33", color: b ? c : "#62709b" }}
              >
                {b}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label={t("Sign")} value={d.sign ? "−" : "+"} color={COL.s} sub={tf("bit = {b}", { b: d.sign })} />
        <Stat label={t("Exponent")} value={d.exp} color={COL.e} sub={d.kind === "normal" || d.kind === "subnormal" ? tf("stored {e} − bias {b} = {u}", { e: d.kind === "subnormal" ? 1 : d.exp, b: bias, u: d.unbiased }) : tf("bias = {b}", { b: bias })} />
        <Stat label={t("Fraction")} value={<span className="text-base">{d.frac}</span>} color={COL.f} sub={tf("{n} bits after the binary point", { n: fmt.f })} />
      </div>

      <div className="mt-4 rounded-xl border border-line bg-bg/50 px-4 py-3">
        <div className="text-[13px] text-mute">{kindLabel}</div>
        {(d.kind === "normal" || d.kind === "subnormal") && (
          <div className="mt-1 break-all font-mono text-[15px] text-ink" dir="ltr">
            <span style={{ color: COL.s }}>{d.sign ? "−" : "+"}</span>
            <span className="text-good">{lead}</span>.<span style={{ color: COL.f }}>{fracStr.replace(/0+$/, "") || "0"}</span>
            <sub>2</sub> × 2<sup style={{ color: COL.e }}>{d.unbiased}</sup>
          </div>
        )}
        <div className="mt-1 font-mono text-2xl font-bold text-ink" dir="ltr">= {fmtValue(d.value)}</div>
        {err > 0 && (
          <div className="mt-1 text-[12px] text-dim">
            {tf("{x} is not exactly representable: stored value is off by {e}% (rounded to nearest, ties to even).", { x: entry, e: (err * 100).toPrecision(2) })}
          </div>
        )}
      </div>

      <Callout title={t("Normalization")} tone="idea">
        {t("Every normal number is shifted until its binary point sits just after the first 1, so that 1 never needs storing — a free extra bit of precision. The exponent is stored with a bias (15 for half, 127 for single) so that bigger exponents compare as bigger unsigned integers. The all-0 and all-1 exponent fields are reserved: zeros and subnormals fill the gap near 0, infinities and NaN catch overflow and invalid results.")}
      </Callout>
    </Panel>
  );
}
