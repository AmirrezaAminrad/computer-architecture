import { useMemo, useState } from "react";
import { Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { quineMcCluskey, termOf } from "../../lib/qm";
import { cn } from "../../utils/cn";

const O = "#fb923c";
const V = ["A", "B", "C"];

/** "1-0" → literals of a product (SOP) or of a sum (POS: complemented, from the 0-cover). */
const lits = (bits: string, pos: boolean) =>
  [...bits].flatMap((c, i) => (c === "-" ? [] : [{ v: i, neg: pos ? c === "1" : c === "0" }]));

export function TwoLevel() {
  const { t } = useLang();
  const [ones, setOnes] = useState<number[]>([1, 3, 4, 5]);
  const [m, setM] = useState(5);
  const [form, setForm] = useState<"nand" | "nor">("nand");
  const inBit = (i: number) => (m >> (2 - i)) & 1;
  const sop = useMemo(() => quineMcCluskey(3, new Set(ones)).cover, [ones]);
  const zeros = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !ones.includes(x));
  const pos = useMemo(() => quineMcCluskey(3, new Set(zeros)).cover, [zeros.join()]);
  const f = ones.includes(m) ? 1 : 0;
  const isNand = form === "nand";
  const terms = isNand ? sop : pos;
  const litVal = (l: { v: number; neg: boolean }) => inBit(l.v) ^ (l.neg ? 1 : 0);
  const litStr = (l: { v: number; neg: boolean }) => V[l.v] + (l.neg ? "′" : "");
  // first level: NAND of the product's literals (= complement of the AND) / NOR of the sum's literals
  const first = terms.map((x) => {
    const L = lits(x.bits, !isNand);
    const inner = isNand ? L.every((l) => litVal(l) === 1) : L.some((l) => litVal(l) === 1);
    return { L, out: inner ? 0 : 1 };
  });
  const out = isNand ? (first.some((g) => g.out === 0) ? 1 : 0) : first.some((g) => g.out === 1) ? 0 : 1;
  const expr = isNand
    ? sop.map((x) => termOf(x.bits)).join(" + ") || "0"
    : pos.map((x) => "(" + lits(x.bits, true).map(litStr).join(" + ") + ")").join("") || "1";
  return (
    <div className="space-y-5">
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
        <Panel title={t("Pick the function and the inputs")}>
          <div className="mb-3 text-[12px] text-dim">{t("Click a row's F to change the function; click ABC to apply that input.")}</div>
          <table className="text-center font-mono text-[13px]" dir="ltr">
            <thead><tr className="text-[11px] text-dim"><th className="px-2">ABC</th><th className="px-2">F</th></tr></thead>
            <tbody>
              {Array.from({ length: 8 }, (_, r) => (
                <tr key={r} className={r === m ? "bg-[#fb923c]/15" : ""}>
                  <td><button type="button" onClick={() => setM(r)} className="px-2 py-0.5 text-mute hover:text-ink">{r.toString(2).padStart(3, "0")}</button></td>
                  <td>
                    <button type="button" onClick={() => setOnes(ones.includes(r) ? ones.filter((x) => x !== r) : [...ones, r])} className={cn("px-2 py-0.5 font-bold", ones.includes(r) ? "text-[#fb923c]" : "text-dim")}>
                      {ones.includes(r) ? 1 : 0}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel
          title={isNand ? t("SOP → NAND-NAND") : t("POS → NOR-NOR")}
          right={<Segmented value={form} onChange={setForm} color={O} options={[{ value: "nand", label: "NAND-NAND" }, { value: "nor", label: "NOR-NOR" }]} />}
        >
          <div className="font-mono text-[15px] text-ink" dir="ltr">F = {expr}</div>
          <div className="mt-4 grid items-center gap-4 md:grid-cols-[1fr_auto_auto]" dir="ltr">
            <div className="space-y-2">
              {first.map((g, i) => (
                <div key={i} className="flex items-center gap-2 font-mono text-[13px]">
                  <span className="text-mute">{g.L.map((l) => <span key={l.v} className={litVal(l) ? "text-logic" : "text-dim"}>{litStr(l)} </span>)}</span>
                  <span className="rounded border border-line px-1.5 text-[11px] text-dim">{isNand ? "NAND" : "NOR"}</span>
                  <span className={g.out ? "font-bold text-logic" : "text-dim"}>→ {g.out}</span>
                </div>
              ))}
              {first.length === 0 && <div className="text-[13px] text-dim">{t("constant function — no first-level gates")}</div>}
            </div>
            <span className="rounded-lg border border-[#fb923c]/60 px-2 py-1 font-mono text-xs text-[#fb923c]">{isNand ? "NAND" : "NOR"}</span>
            <span className={cn("font-mono text-2xl font-bold", (first.length ? out : f) ? "text-logic" : "text-dim")}>F = {first.length ? out : f}</span>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-mute">
            {isNand
              ? t("Take the minimal sum of products and replace every gate — the ANDs and the OR — with NAND. De Morgan makes it exact: (X′·Y′)′ = X + Y, so a NAND fed by NAND outputs is an OR of the products. A single-literal term needs an inverter instead of a first-level gate.")
              : t("Dually, take the minimal product of sums (group the 0s) and replace every OR and the AND with NOR: (X′ + Y′)′ = X·Y. Same function, one gate type.")}
          </p>
          <p className="mt-2 text-[12px] text-dim">
            {t("The eight non-degenerate two-level forms reduce to two families: AND-OR = NAND-NAND = OR-NAND = NOR-OR for sums of products, and OR-AND = NOR-NOR = AND-NOR = NAND-AND for products of sums.")}
          </p>
        </Panel>
      </div>
      <Panel title={t("Why NAND and NOR are universal")}>
        <div className="grid gap-3 font-mono text-[13px] text-ink sm:grid-cols-3" dir="ltr">
          <div className="rounded-lg border border-line bg-bg/40 px-3 py-2">NOT A = (A·A)′ = (A + A)′</div>
          <div className="rounded-lg border border-line bg-bg/40 px-3 py-2">A·B = ((A·B)′)′ = (A′ + B′)′</div>
          <div className="rounded-lg border border-line bg-bg/40 px-3 py-2">A + B = (A′·B′)′ = ((A + B)′)′</div>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-mute">
          {t("Either gate alone can build NOT, AND and OR, so it can build anything. In CMOS a NAND or NOR takes four transistors while AND and OR need six, which is why real chips are made mostly of them.")}
        </p>
      </Panel>
    </div>
  );
}
