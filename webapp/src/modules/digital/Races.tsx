import { useState } from "react";
import { Button, Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { raceKind, settle, type FlowTable } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";

const O = "#fb923c";
const ROWS = [0, 1, 3, 2]; // y1y2 in Gray order
const b2 = (y: number) => `${(y >> 1) & 1}${y & 1}`;

const TABLES: Record<"non" | "crit" | "cycle", FlowTable> = {
  non: [[0, 3], [1, 3], [0, 3], [2, 3]],
  crit: [[0, 3], [1, 1], [0, 3], [2, 3]],
  cycle: [[0, 1], [1, 3], [0, 3], [2, 3]],
};

export function Races() {
  const { t } = useLang();
  const [which, setWhich] = useState<keyof typeof TABLES>("non");
  const [y, setY] = useState(0);
  const [x, setX] = useState(0);
  const [order, setOrder] = useState<"y1" | "y2">("y1");
  const [path, setPath] = useState<number[]>([]);
  const table = TABLES[which];
  const flip = () => {
    const nx = 1 - x;
    const p = settle(table, y, nx, order);
    setX(nx);
    setPath(p);
    setY(p[p.length - 1]);
  };
  const reset = (k: keyof typeof TABLES) => {
    setWhich(k);
    setY(0);
    setX(0);
    setPath([]);
  };
  const info = raceKind(table, 0, 1);
  return (
    <Panel
      title={t("Races in an asynchronous circuit")}
      right={
        <Segmented
          value={which}
          onChange={reset}
          color={O}
          options={[
            { value: "non", label: t("Non-critical race") },
            { value: "crit", label: t("Critical race") },
            { value: "cycle", label: t("Fixed with a cycle") },
          ]}
        />
      }
    >
      <div className="grid items-start grid-cols-1 gap-5 md:grid-cols-[auto_1fr]">
        <div className="space-y-3">
          <table className="text-center font-mono text-[14px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim"><th className="pe-2">y₁y₂</th><th className="px-3">x = 0</th><th className="px-3">x = 1</th></tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r}>
                  <td className="pe-2 text-dim">{b2(r)}</td>
                  {[0, 1].map((c) => {
                    const Y = table[r][c];
                    const stable = Y === r;
                    const here = r === y && c === x;
                    const visited = c === x && path.includes(r) && !here;
                    return (
                      <td key={c} className="p-1">
                        <span className={cn("inline-flex h-9 w-12 items-center justify-center rounded-lg border", here ? "border-[#fb923c] bg-[#fb923c]/20 text-ink" : visited ? "border-[#fbbf24]/60 text-[#fbbf24]" : "border-line text-mute", stable && "rounded-full font-bold")}>
                          {b2(Y)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" color={O} onClick={flip}>{x ? t("Set x = 0") : t("Set x = 1")}</Button>
            <Segmented value={order} onChange={setOrder} color={O} options={[{ value: "y1", label: t("y₁ is faster") }, { value: "y2", label: t("y₂ is faster") }]} />
          </div>
          {path.length > 1 && (
            <div className="font-mono text-[13px] text-mute" dir="ltr">{path.map(b2).join(" → ")}</div>
          )}
        </div>
        <div className="text-[13px] leading-relaxed text-mute">
          <p>
            {t("Each entry is the next value Y₁Y₂ the feedback loops will settle toward; circled entries are stable (Y = y). From the stable state 00, set x = 1: the table asks for 11, so both state variables must change. Real gates never switch at exactly the same instant — whichever is faster moves first, and the circuit passes through 10 or 01 on the way.")}
          </p>
          <p className={cn("mt-3 rounded-lg px-3 py-2 font-semibold", which === "cycle" ? "bg-good/10 text-good" : info.critical ? "bg-bad/10 text-bad" : "bg-[#fbbf24]/10 text-[#fbbf24]")}>
            {which === "cycle"
              ? t("No race: 00 is sent to 01 first and 01 then to 11. Only one variable changes at a time, so the order of gate delays no longer matters.")
              : info.critical
                ? t("Critical race: if y₂ wins, the circuit lands in the stable state 01 and stays there — the final state depends on which gate was faster. Try both orders.")
                : t("Non-critical race: both orders end in the same stable state 11, so the race is harmless.")}
          </p>
          <p className="mt-3">{t("Fixes: choose a state assignment in which every required transition changes only one variable, or insert a cycle through unused states, as in the third table.")}</p>
        </div>
      </div>
    </Panel>
  );
}
