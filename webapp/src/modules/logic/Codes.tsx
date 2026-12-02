import { useState } from "react";
import { Button, Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { BCD_2421, BCD_8421, XS3, fromGray, hammingData, hammingEncode, hammingSyndrome, parityBit, popcount, toGray } from "../../lib/numcodes";
import { bin } from "../../components/ui";
import { cn } from "../../utils/cn";
import { BitRow } from "./Stepper";

const C = "#22d3ee";

/* ── BCD family ─────────────────────────────────────────── */

function Bcd() {
  const { t, ts } = useLang();
  const [num, setNum] = useState("2709");
  const digits = [...num].map(Number);
  const codes = [
    { name: ts("8421 (BCD)"), f: BCD_8421, note: t("weights 8-4-2-1; codes 1010–1111 are unused") },
    { name: "2421", f: BCD_2421, note: t("weights 2-4-2-1; self-complementing — flip the bits of d to get 9 − d") },
    { name: ts("Excess-3"), f: XS3, note: t("8421 code of d + 3; also self-complementing, and never all zeros") },
  ];
  return (
    <Panel title={t("Decimal digits in four bits")}>
      <label className="mb-4 flex items-center gap-2 text-sm text-mute">
        {t("Decimal number")}
        <input
          dir="ltr"
          value={num}
          maxLength={6}
          onChange={(e) => setNum(e.target.value.replace(/\D/g, "").slice(0, 6) || "0")}
          className="w-28 rounded-lg border border-line bg-bg/60 px-2 py-1 font-mono text-ink outline-none focus:border-logic"
        />
        <span className="font-mono text-xs text-dim" dir="ltr">= {bin(Number(num), 1)}₂</span>
      </label>
      <div className="space-y-3">
        {codes.map((c) => (
          <div key={c.name} className="rounded-xl border border-line bg-bg/40 px-3.5 py-2.5">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-ink">{c.name}</span>
              <span className="text-[12px] text-dim">{c.note}</span>
            </div>
            <div dir="ltr" className="flex flex-wrap gap-2 font-mono">
              {digits.map((d, i) => (
                <span key={i} className="rounded-md border border-line bg-raised px-2 py-1 text-center">
                  <span className="block text-[10px] text-dim">{d}</span>
                  <span className="font-bold text-logic">{bin(c.f(d), 4)}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-mute">
        {t("BCD spends more bits than plain binary but converts to and from decimal display digits with no division at all — calculators, clocks and meters use it for exactly that reason.")}
      </p>
    </Panel>
  );
}

/* ── Gray code ──────────────────────────────────────────── */

function Gray() {
  const { t, tf } = useLang();
  const [v, setV] = useState(7);
  const g = toGray(v);
  const changedB = popcount(v ^ ((v + 1) & 15));
  const changedG = popcount(g ^ toGray((v + 1) & 15));
  return (
    <Panel title={t("Gray code — one bit changes per step")}>
      <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-[auto_1fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-14 text-[13px] text-mute">{t("Binary")}</span>
            <BitRow value={v} n={4} onChange={setV} color={C} />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-14 text-[13px] text-mute">{t("Gray")}</span>
            <BitRow value={g} n={4} onChange={(x) => setV(fromGray(x))} color="#fbbf24" />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setV((v + 15) & 15)}>−1</Button>
            <Button variant="primary" color={C} onClick={() => setV((v + 1) & 15)}>+1</Button>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-mute">
            {tf("Next step {a} → {b}: binary flips {nb} bit(s), Gray flips {ng}.", { a: v, b: (v + 1) & 15, nb: changedB, ng: changedG })}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="font-mono text-[13px]" dir="ltr">
            <tbody>
              {[0, 1].map((half) => (
                <tr key={half}>
                  {Array.from({ length: 8 }, (_, k) => {
                    const i = half * 8 + k;
                    return (
                      <td key={i} className={cn("px-1.5 py-1 text-center", i === v ? "rounded bg-logic/15 text-ink" : "text-dim")}>
                        <div className="text-[10px]">{i}</div>
                        <div className="font-bold" style={{ color: i === v ? "#fbbf24" : undefined }}>{bin(toGray(i), 4)}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[13px] leading-relaxed text-mute">
            {t("Binary → Gray: g = b ⊕ (b ≫ 1), so each Gray bit is the XOR of two neighbouring binary bits. Gray → binary runs the XOR from the MSB down. Shaft encoders and K-map axes use Gray order so that a reading caught mid-change is off by at most one step.")}
          </p>
        </div>
      </div>
    </Panel>
  );
}

/* ── Parity ─────────────────────────────────────────────── */

function Parity() {
  const { t } = useLang();
  const [data, setData] = useState(0b1011001);
  const [odd, setOdd] = useState(false);
  const [noise, setNoise] = useState(0);
  const p = parityBit(data, odd);
  const sent = (data << 1) | p;
  const got = sent ^ noise;
  const err = (popcount(got) & 1) ^ (odd ? 1 : 0);
  return (
    <Panel title={t("Parity — detect a single flipped bit")} right={<Segmented value={odd ? "o" : "e"} onChange={(x) => setOdd(x === "o")} color={C} options={[{ value: "e", label: t("even") }, { value: "o", label: t("odd") }]} />}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-24 text-[13px] text-mute">{t("Data (7 bits)")}</span>
          <BitRow value={data} n={7} onChange={(x) => { setData(x); setNoise(0); }} color={C} />
          <span className="text-[13px] text-mute">→ P =</span>
          <span className="font-mono text-lg font-bold text-[#fbbf24]">{p}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-24 text-[13px] text-mute">{t("Received")}</span>
          <BitRow value={got} n={8} onChange={(x) => setNoise(x ^ sent)} color={noise ? "#fb7185" : "#34d399"} />
          <span className={cn("rounded-md px-2 py-1 text-[13px] font-semibold", err ? "bg-bad/15 text-bad" : "bg-good/15 text-good")}>
            {err ? t("checker = 1 → error detected") : noise ? t("checker = 0 → an even number of flips slips through") : t("checker = 0 → looks fine")}
          </span>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-mute">
        {t("Click bits in the received word to inject noise. The generator and the checker are the same XOR tree: XOR all data bits to get P (inverted for odd parity), XOR every received bit to check. One bit of overhead catches any odd number of errors, but cannot say which bit broke.")}
      </p>
    </Panel>
  );
}

/* ── Hamming(7,4) ───────────────────────────────────────── */

function Hamming() {
  const { t, tf } = useLang();
  const [data, setData] = useState(0b1011);
  const [flip, setFlip] = useState(0);
  const w = hammingEncode(data);
  const rx = [...w];
  if (flip) rx[flip] ^= 1;
  const syn = hammingSyndrome(rx);
  const fixed = [...rx];
  if (syn) fixed[syn] ^= 1;
  const checks = [1, 2, 4].map((p) => ({ p, pos: [1, 2, 3, 4, 5, 6, 7].filter((q) => q & p), bad: (syn & p) !== 0 }));
  return (
    <Panel title={t("Hamming (7,4) — locate and fix one error")}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-[13px] text-mute">{t("Data d₁d₂d₃d₄")}</span>
        <BitRow value={data} n={4} onChange={(x) => { setData(x); setFlip(0); }} color={C} />
        <span className="text-[13px] text-dim">{t("Parity bits sit at the power-of-two positions 1, 2, 4; data fills 3, 5, 6, 7.")}</span>
      </div>
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Received word — click a bit to flip it")}</div>
      <div dir="ltr" className="flex flex-wrap gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7].map((pos) => {
          const isP = pos === 1 || pos === 2 || pos === 4;
          const flipped = pos === flip;
          return (
            <button
              key={pos}
              type="button"
              onClick={() => setFlip(flipped ? 0 : pos)}
              className={cn("flex h-14 w-11 flex-col items-center justify-center rounded-lg border font-mono transition-all active:scale-90", flipped ? "border-bad bg-bad/15" : "border-line bg-raised")}
            >
              <span className="text-[10px] text-dim">{pos}</span>
              <span className={cn("text-lg font-bold", flipped ? "text-bad" : isP ? "text-[#fbbf24]" : "text-logic")}>{rx[pos]}</span>
              <span className="text-[9px] text-dim">{isP ? `P${pos}` : `d${[0, 0, 0, 1, 0, 2, 3, 4][pos]}`}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {checks.map((c) => (
          <div key={c.p} className={cn("rounded-xl border px-3 py-2", c.bad ? "border-bad/50 bg-bad/10" : "border-line bg-bg/40")}>
            <div className="font-mono text-[13px] font-bold text-ink" dir="ltr">
              C{c.p} = {c.pos.map((q) => `b${q}`).join("⊕")} = {c.bad ? 1 : 0}
            </div>
            <div className="text-[11px] text-dim">{tf("positions whose number has the {p} bit set", { p: c.p })}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-mute">{t("Syndrome C₄C₂C₁")}</span>
        <span className="font-mono text-lg font-bold text-ink" dir="ltr">{bin(syn, 3)} = {syn}</span>
        <span className={cn("rounded-md px-2 py-1 text-[13px] font-semibold", syn ? "bg-bad/15 text-bad" : "bg-good/15 text-good")}>
          {syn ? tf("bit {p} is wrong — flip it back; data = {d}", { p: syn, d: bin(hammingData(fixed), 4) }) : t("syndrome 0 — no single-bit error")}
        </span>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-mute">
        {t("Each check bit covers the positions whose binary number contains it, so a flip at position k fails exactly the checks that spell k in binary. Two flips give a wrong, non-zero syndrome — adding one overall parity bit (SEC-DED) tells that case apart.")}
      </p>
    </Panel>
  );
}

export function Codes() {
  const { t } = useLang();
  const [tab, setTab] = useState<"bcd" | "gray" | "par" | "ham">("bcd");
  return (
    <div className="space-y-5">
      <Segmented
        value={tab}
        onChange={setTab}
        color={C}
        options={[
          { value: "bcd", label: t("BCD, 2421, excess-3") },
          { value: "gray", label: t("Gray code") },
          { value: "par", label: t("Parity") },
          { value: "ham", label: t("Hamming code") },
        ]}
      />
      {tab === "bcd" && <Bcd />}
      {tab === "gray" && <Gray />}
      {tab === "par" && <Parity />}
      {tab === "ham" && <Hamming />}
    </div>
  );
}
