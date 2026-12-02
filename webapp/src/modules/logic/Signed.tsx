import { useState } from "react";
import { Button, Callout, Panel, Segmented, Slider } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { DIGITS, addFlags, diminishedComp, fmtDigits, interpret, subDiminished, subRadix, toDigits } from "../../lib/numcodes";
import { cn } from "../../utils/cn";
import { BitRow } from "./Stepper";

const C = "#22d3ee";

/* ── 1. One pattern, four readings ──────────────────────── */

function Readings() {
  const { t, tf } = useLang();
  const [n, setN] = useState(4);
  const [v, setV] = useState(0b1011);
  const r = interpret(v, n);
  const m = 2 ** n - 1;
  const half = 2 ** (n - 1);
  const rows = [
    { name: t("Unsigned"), val: r.unsigned, range: `0 … ${m}`, zeros: "1", how: t("every bit has a positive weight") },
    { name: t("Sign-magnitude"), val: r.signMag, range: `−${half - 1} … ${half - 1}`, zeros: "2", how: t("MSB is the sign, the rest is the size") },
    { name: t("1's complement"), val: r.ones, range: `−${half - 1} … ${half - 1}`, zeros: "2", how: t("negative = every bit flipped") },
    { name: t("2's complement"), val: r.twos, range: `−${half} … ${half - 1}`, zeros: "1", how: t("negative = flip and add 1; MSB weighs −2ⁿ⁻¹") },
  ];
  return (
    <Panel
      title={t("Same bits, four meanings")}
      right={<Segmented value={n} onChange={(x) => { setN(x); setV(v & (2 ** x - 1)); }} color={C} options={[{ value: 4, label: tf("{n} bits", { n: 4 }) }, { value: 8, label: tf("{n} bits", { n: 8 }) }]} />}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <BitRow value={v} n={n} onChange={setV} color={C} />
        <Button onClick={() => setV(v ^ m)}>{t("Flip all (1's comp.)")}</Button>
        <Button onClick={() => setV(((v ^ m) + 1) & m)}>{t("Flip + 1 (2's comp.)")}</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-widest text-dim">
              <th className="py-1 pe-3 text-start font-semibold">{t("System")}</th>
              <th className="py-1 pe-3 text-start font-semibold">{t("Value")}</th>
              <th className="py-1 pe-3 text-start font-semibold">{t("Range")}</th>
              <th className="py-1 pe-3 text-start font-semibold">{t("Zeros")}</th>
              <th className="py-1 text-start font-semibold">{t("Rule")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={i} className="border-t border-line/60">
                <td className="py-1.5 pe-3 font-semibold text-ink">{x.name}</td>
                <td className="py-1.5 pe-3 font-mono text-lg font-bold text-logic" dir="ltr">{Object.is(x.val, -0) ? "−0" : x.val}</td>
                <td className="py-1.5 pe-3 font-mono text-mute" dir="ltr">{x.range}</td>
                <td className="py-1.5 pe-3 font-mono text-mute">{x.zeros}</td>
                <td className="py-1.5 text-[13px] text-dim">{x.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-mute">
        {t("Set only the MSB to see the three signed systems disagree most: sign-magnitude and 1's complement read it as a negative zero or −(2ⁿ⁻¹−1), while 2's complement reads it as the most negative number, which has no positive partner.")}
      </p>
    </Panel>
  );
}

/* ── 2. (r−1)'s and r's complement subtraction ──────────── */

function DigitsBox({ label, d, note, color }: { label: string; d: number[]; note?: string; color?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-line/50 py-1.5">
      <span className="text-[13px] text-mute">{label}</span>
      <span className="font-mono text-base font-bold tracking-[0.12em]" dir="ltr" style={{ color: color ?? "#e8ecfb" }}>
        {fmtDigits(d)}
        {note && <span className="ms-2 text-[11px] font-normal tracking-normal text-dim">{note}</span>}
      </span>
    </div>
  );
}

function ComplementSub() {
  const { t, ts, tf } = useLang();
  const [r, setR] = useState(10);
  const [n, setN] = useState(4);
  const [m, setM] = useState(3250);
  const [nn, setNn] = useState(7215);
  const max = r ** n - 1;
  const parse = (s: string) => {
    const x = parseInt(s, r);
    return Number.isNaN(x) || [...s.toUpperCase()].some((c) => DIGITS.indexOf(c) < 0 || DIGITS.indexOf(c) >= r) ? null : Math.min(x, max);
  };
  const setBase = (b: number) => {
    setR(b);
    setM((x) => Math.min(x, b ** n - 1));
    setNn((x) => Math.min(x, b ** n - 1));
  };
  const rc = subRadix(m, nn, r, n);
  const dc = subDiminished(m, nn, r, n);
  const dig = (x: number) => toDigits(x, r, n);
  const carryDigits = (sum: number) => [Math.floor(sum / r ** n), ...dig(sum % r ** n)];
  const fmtRes = (x: number) => (x < 0 ? "−" : "") + fmtDigits(toDigits(Math.abs(x), r, n)).replace(/^0+(?=.)/, "");
  const Col = ({ title, s, diminished }: { title: string; s: ReturnType<typeof subRadix>; diminished: boolean }) => (
    <div className="rounded-xl border border-line bg-bg/40 p-3.5">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-logic">{title}</div>
      <DigitsBox label="M" d={dig(m)} />
      <DigitsBox label={diminished ? tf("{r}'s complement of N", { r: r - 1 }) : tf("{r}'s complement of N", { r })} d={dig(s.comp)} note={diminished ? ts("each digit → (r−1) − digit") : ts("(r−1)'s complement + 1")} />
      <DigitsBox label={ts("M + complement")} d={carryDigits(diminished ? m + diminishedComp(nn, r, n) : m + r ** n - nn)} color="#fbbf24" />
      <div className="mt-2 text-[13px] leading-relaxed text-mute">
        {s.carry
          ? diminished
            ? t("End carry → M ≥ N. Add the carry back into the lowest digit (end-around carry).")
            : t("End carry → M ≥ N. Drop the carry; what is left is the answer.")
          : diminished
            ? t("No end carry → M < N. The answer is negative: take the (r−1)'s complement of the sum.")
            : t("No end carry → M < N. The answer is negative: take the r's complement of the sum.")}
      </div>
      <div className="mt-2 font-mono text-xl font-bold text-good" dir="ltr">
        = {fmtRes(s.result)}
        <sub className="text-xs text-dim">{r}</sub>
      </div>
    </div>
  );
  return (
    <Panel title={t("Subtract by adding a complement — any base")}>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Slider label={t("Base r")} value={r} min={2} max={16} onChange={setBase} color={C} />
        <Slider label={t("Digits n")} value={n} min={2} max={r <= 4 ? 8 : 4} onChange={(x) => { setN(x); setM((v) => Math.min(v, r ** x - 1)); setNn((v) => Math.min(v, r ** x - 1)); }} color={C} />
        {(
          [
            ["M", m, setM],
            ["N", nn, setNn],
          ] as const
        ).map(([lab, val, set]) => (
          <label key={lab} className="flex items-center gap-2 text-xs text-mute">
            <span className="font-mono font-bold text-ink">{lab}</span>
            <input
              dir="ltr"
              key={`${lab}${r}${n}`}
              defaultValue={fmtDigits(dig(val))}
              onChange={(e) => {
                const x = parse(e.target.value.trim());
                if (x !== null) set(x);
              }}
              className="w-full rounded-lg border border-line bg-bg/60 px-2 py-1 font-mono text-sm text-ink outline-none focus:border-logic"
            />
          </label>
        ))}
      </div>
      <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-2">
        <Col title={ts("r's complement")} s={rc} diminished={false} />
        <Col title={ts("(r−1)'s complement")} s={dc} diminished />
      </div>
      <p className="mt-3 text-[13px] text-dim">
        {tf("Check: {m} − {n} = {d} in decimal.", { m, n: nn, d: m - nn })}
      </p>
    </Panel>
  );
}

/* ── 3. N Z C V flags ───────────────────────────────────── */

function Flags() {
  const { t, tf } = useLang();
  const [a, setA] = useState(0x70);
  const [b, setB] = useState(0x30);
  const [sub, setSub] = useState(false);
  const f = addFlags(a, b, 8, sub);
  const s8 = (x: number) => (x & 0x80 ? x - 256 : x);
  const flags = [
    { k: "N", on: f.N, hint: t("result's MSB — negative if read as signed") },
    { k: "Z", on: f.Z, hint: t("every result bit is 0") },
    { k: "C", on: f.C, hint: sub ? t("carry out of the MSB; for A − B, C = 1 means no borrow (A ≥ B unsigned)") : t("carry out of the MSB — unsigned overflow") },
    { k: "V", on: f.V, hint: t("both operands share a sign the result lacks — signed overflow") },
  ];
  return (
    <Panel title={t("Status flags after an 8-bit add or subtract")} right={<Segmented value={sub ? "s" : "a"} onChange={(x) => setSub(x === "s")} color={C} options={[{ value: "a", label: "A + B" }, { value: "s", label: "A − B" }]} />}>
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["A", a, setA],
            ["B", b, setB],
          ] as const
        ).map(([lab, val, set]) => (
          <div key={lab} className="flex flex-wrap items-center gap-2">
            <span className="w-4 font-mono font-bold text-ink">{lab}</span>
            <BitRow value={val} n={8} onChange={set} color={C} />
            <span className="font-mono text-xs text-dim" dir="ltr">{val} / {s8(val)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-[13px] text-mute">{t("Result")}</span>
        <BitRow value={f.res} n={8} color="#fbbf24" />
        <span className="font-mono text-sm text-ink" dir="ltr">
          {tf("unsigned {u} · signed {s}", { u: f.res, s: s8(f.res) })}
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {flags.map((x) => (
          <div key={x.k} className={cn("rounded-xl border px-3 py-2.5", x.on ? "border-logic/60 bg-logic/10" : "border-line bg-bg/50")}>
            <div className={cn("font-mono text-lg font-bold", x.on ? "text-logic" : "text-dim")} dir="ltr">{x.k} = {x.on}</div>
            <div className="text-[11px] leading-snug text-dim">{x.hint}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          [0x70, 0x30, false, "112 + 48"],
          [0xff, 0x01, false, "255 + 1"],
          [0x80, 0x01, true, "−128 − 1"],
          [0x05, 0x07, true, "5 − 7"],
          [0x2a, 0x2a, true, "42 − 42"],
        ].map(([x, y, s, lab]) => (
          <Button key={lab as string} className="!px-2.5 !py-1 !text-xs" onClick={() => { setA(x as number); setB(y as number); setSub(s as boolean); }}>
            <span dir="ltr">{lab}</span>
          </Button>
        ))}
      </div>
    </Panel>
  );
}

export function Signed() {
  const { t } = useLang();
  const [tab, setTab] = useState<"read" | "sub" | "flags">("read");
  return (
    <div className="space-y-5">
      <Segmented
        value={tab}
        onChange={setTab}
        color={C}
        options={[
          { value: "read", label: t("Signed representations") },
          { value: "sub", label: t("Complement subtraction") },
          { value: "flags", label: t("N Z C V flags") },
        ]}
      />
      {tab === "read" && <Readings />}
      {tab === "sub" && <ComplementSub />}
      {tab === "flags" && <Flags />}
      <Callout title={t("One adder, many meanings")} tone="note">
        {t("The hardware never knows which reading you intend. It adds bit patterns and raises all four flags; the program then checks C for unsigned results and V for signed ones.")}
      </Callout>
    </div>
  );
}

