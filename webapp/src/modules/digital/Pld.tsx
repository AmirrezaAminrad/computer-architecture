import { useState } from "react";
import { Callout, Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { termOf, quineMcCluskey } from "../../lib/qm";
import { cn } from "../../utils/cn";

const O = "#fb923c";
const LITS = ["A", "A′", "B", "B′", "C", "C′"];
const bitOf = (m: number, v: number) => (m >> (2 - v)) & 1;
/** literal k (A, A′, B, …) is true for minterm m */
const litTrue = (k: number, m: number) => (bitOf(m, k >> 1) === 1) === (k % 2 === 0);

type Kind = "rom" | "pla" | "pal";
const parse = (s: string) => [...s].map((c) => c === "1");

const DEFAULT_AND: Record<"pla" | "pal", boolean[][]> = {
  // PLA: AB′, AC, BC shared by both outputs; PAL: AB′, AC | AC, BC (no sharing allowed)
  pla: ["100100", "100010", "001010", "000000"].map(parse),
  pal: ["100100", "100010", "100010", "001010"].map(parse),
};
const DEFAULT_OR_PLA = ["10", "11", "01", "00"].map(parse);

function Fuse({ on, onClick, fixed }: { on: boolean; onClick?: () => void; fixed?: boolean }) {
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      className={cn("relative flex h-8 w-8 items-center justify-center", onClick ? "hover:bg-white/5" : "cursor-default")}
    >
      <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
      {on && <span className={cn("relative z-10 font-bold", fixed ? "text-dim" : "text-[#fb923c]")}>{fixed ? "●" : "✕"}</span>}
    </button>
  );
}

export function Pld() {
  const { t } = useLang();
  const [kind, setKind] = useState<Kind>("pla");
  const [and, setAnd] = useState(DEFAULT_AND);
  const [orPla, setOrPla] = useState(DEFAULT_OR_PLA);
  const [rom, setRom] = useState<boolean[][]>(() =>
    Array.from({ length: 8 }, (_, m) => [(bitOf(m, 0) && !bitOf(m, 1)) || (bitOf(m, 0) && bitOf(m, 2)), (bitOf(m, 0) && bitOf(m, 2)) || (bitOf(m, 1) && bitOf(m, 2))].map(Boolean)),
  );

  const termVal = (row: boolean[], m: number) => row.some(Boolean) && row.every((c, k) => !c || litTrue(k, m));
  const outs: number[][] = [0, 1].map((o) =>
    Array.from({ length: 8 }, (_, m) => {
      if (kind === "rom") return rom[m][o] ? 1 : 0;
      if (kind === "pla") return and.pla.some((row, i) => orPla[i][o] && termVal(row, m)) ? 1 : 0;
      return and.pal.some((row, i) => (i >> 1) === o && termVal(row, m)) ? 1 : 0; // PAL: terms 0–1 feed F₁, 2–3 feed F₂
    }),
  );
  const sop = (o: number) => {
    const ones = outs[o].flatMap((v, m) => (v ? [m] : []));
    if (!ones.length) return "0";
    return quineMcCluskey(3, new Set(ones)).cover.map((c) => termOf(c.bits)).join(" + ");
  };
  const flipAnd = (i: number, k: number) => {
    const key = kind as "pla" | "pal";
    setAnd({ ...and, [key]: and[key].map((r, a) => (a === i ? r.map((c, b) => (b === k ? !c : c)) : r)) });
  };
  const rowLabel = (row: boolean[]) => (row.some(Boolean) ? row.flatMap((c, k) => (c ? [LITS[k]] : [])).join("") : "—");

  return (
    <div className="space-y-5">
      <Segmented
        value={kind}
        onChange={setKind}
        color={O}
        options={[
          { value: "rom", label: t("ROM: fixed AND, programmable OR") },
          { value: "pla", label: t("PLA: both programmable") },
          { value: "pal", label: t("PAL: programmable AND, fixed OR") },
        ]}
      />
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
        <Panel title={t("Fuse map — click a crossing to program it")} bodyClassName="overflow-x-auto">
          <table className="font-mono text-[12px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim">
                <th className="pe-2" />
                {kind === "rom" ? <th className="px-1" colSpan={1}>{t("decoder")}</th> : LITS.map((l) => <th key={l} className="w-8">{l}</th>)}
                <th className="w-3" />
                <th className="w-8">F₁</th>
                <th className="w-8">F₂</th>
              </tr>
            </thead>
            <tbody>
              {kind === "rom"
                ? rom.map((r, m) => (
                    <tr key={m}>
                      <td className="pe-2 text-end text-dim">m{m}</td>
                      <td className="px-2 text-mute">{[0, 1, 2].map((v) => (bitOf(m, v) ? "ABC"[v] : "ABC"[v] + "′")).join("")}</td>
                      <td />
                      {[0, 1].map((o) => (
                        <td key={o}><Fuse on={r[o]} onClick={() => setRom(rom.map((x, a) => (a === m ? x.map((c, b) => (b === o ? !c : c)) : x)))} /></td>
                      ))}
                    </tr>
                  ))
                : and[kind].map((row, i) => (
                    <tr key={i}>
                      <td className="pe-2 text-end text-dim">T{i} <span className="text-mute">{rowLabel(row)}</span></td>
                      {row.map((c, k) => (
                        <td key={k}><Fuse on={c} onClick={() => flipAnd(i, k)} /></td>
                      ))}
                      <td />
                      {[0, 1].map((o) =>
                        kind === "pla" ? (
                          <td key={o}><Fuse on={orPla[i][o]} onClick={() => setOrPla(orPla.map((x, a) => (a === i ? x.map((c, b) => (b === o ? !c : c)) : x)))} /></td>
                        ) : (
                          <td key={o}><Fuse on={i >> 1 === o} fixed /></td>
                        ),
                      )}
                    </tr>
                  ))}
            </tbody>
          </table>
        </Panel>
        <Panel title={t("Resulting functions")}>
          <div className="space-y-1 font-mono text-[15px] text-ink" dir="ltr">
            <div>F₁ = {sop(0)}</div>
            <div>F₂ = {sop(1)}</div>
          </div>
          <table className="mt-3 text-center font-mono text-[12px]" dir="ltr">
            <tbody>
              <tr className="text-dim"><td className="pe-2 text-end">ABC</td>{Array.from({ length: 8 }, (_, m) => <td key={m} className="px-1.5">{m.toString(2).padStart(3, "0")}</td>)}</tr>
              {[0, 1].map((o) => (
                <tr key={o}><td className="pe-2 text-end text-dim">F{o + 1}</td>{outs[o].map((v, m) => <td key={m} className={v ? "font-bold text-[#fb923c]" : "text-dim"}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[13px] leading-relaxed text-mute">
            {kind === "rom"
              ? t("A ROM's AND array is a full decoder: one fixed line per minterm. You only program the OR side, so any function fits, but the array doubles with every extra input.")
              : kind === "pla"
                ? t("A PLA programs both arrays, so a product term can be shared: here AC feeds both outputs. You pay for the flexibility with slower, larger fuse arrays.")
                : t("A PAL fixes which product terms reach each OR gate. It is cheaper and faster than a PLA, but terms cannot be shared — AC has to be programmed twice.")}
          </p>
          <p className="mt-2 text-[12px] text-dim">{t("✕ = connected. A product term with no connections is treated as unused (0).")}</p>
        </Panel>
      </div>
      <Callout title={t("From fuses to FPGAs")} tone="note">
        {t("The same idea grew up: CPLDs put many PAL blocks on one chip, and FPGAs replace the AND-OR arrays with small lookup tables — tiny ROMs — plus programmable wiring between them.")}
      </Callout>
    </div>
  );
}
