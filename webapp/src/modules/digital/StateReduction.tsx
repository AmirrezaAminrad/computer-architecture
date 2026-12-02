import { useMemo, useState } from "react";
import { Button, Panel, Segmented } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { implicationTable, partitionSteps, type StateTable } from "../../lib/seqlogic";
import { cn } from "../../utils/cn";

const O = "#fb923c";

const PRESETS: StateTable[] = [
  { names: [..."abcdefg"], next: [[0, 1], [2, 3], [0, 3], [4, 5], [0, 5], [6, 5], [0, 5]], out: [[0, 0], [0, 0], [0, 0], [0, 1], [0, 1], [0, 1], [0, 1]] },
  { names: [..."abcdef"], next: [[3, 2], [5, 0], [4, 3], [1, 4], [3, 5], [1, 2]], out: [[0, 0], [0, 0], [0, 1], [1, 0], [0, 1], [1, 0]] },
];

export function StateReduction() {
  const { t, tf } = useLang();
  const [table, setTable] = useState<StateTable>(PRESETS[0]);
  const [pass, setPass] = useState(99);
  const [focus, setFocus] = useState<[number, number] | null>(null);
  const [view, setView] = useState<"imp" | "part">("imp");
  const n = table.names.length;
  const imp = useMemo(() => implicationTable(table), [table]);
  const parts = useMemo(() => partitionSteps(table), [table]);
  const shownPass = Math.min(pass, imp.passes);
  const cell = (i: number, j: number) => imp.cells.get(i < j ? `${i},${j}` : `${j},${i}`)!;
  const isCrossed = (i: number, j: number) => {
    const c = cell(i, j);
    return c.crossed !== null && c.crossed <= shownPass;
  };
  const edit = (s: number, x: number, what: "next" | "out") => {
    setTable({
      ...table,
      next: table.next.map((r, k) => (k === s && what === "next" ? r.map((v, y) => (y === x ? (v + 1) % n : v)) : r)),
      out: table.out.map((r, k) => (k === s && what === "out" ? r.map((v, y) => (y === x ? 1 - v : v)) : r)),
    });
    setPass(99);
  };
  const cls = imp.classes;
  const rep = (s: number) => cls.findIndex((g) => g.includes(s));
  const final = shownPass >= imp.passes;
  const f = focus ? cell(focus[0], focus[1]) : null;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {PRESETS.map((p, i) => (
          <Button key={i} active={table === p} onClick={() => { setTable(p); setPass(99); setFocus(null); }}>{tf("Example {n}", { n: i + 1 })}</Button>
        ))}
        <span className="text-[13px] text-dim">{t("Click a next state to cycle it, or an output to flip it — the tables recompute.")}</span>
      </div>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
        <Panel title={t("State table")}>
          <table className="text-center font-mono text-[14px]" dir="ltr">
            <thead>
              <tr className="text-[11px] text-dim">
                <th className="px-2 pb-1" />
                <th className="px-2" colSpan={2}>{t("next state")}</th>
                <th className="px-2" colSpan={2}>{t("output")}</th>
              </tr>
              <tr className="text-[11px] text-dim"><th /><th>x=0</th><th>x=1</th><th>x=0</th><th>x=1</th></tr>
            </thead>
            <tbody>
              {table.names.map((name, s) => (
                <tr key={s} className={cn("border-t border-line/50", focus?.includes(s) && "bg-[#fb923c]/10")}>
                  <td className="px-2 py-1 font-bold text-ink">{name}</td>
                  {[0, 1].map((x) => (
                    <td key={x} className="px-1">
                      <button type="button" onClick={() => edit(s, x, "next")} className="rounded px-2 py-0.5 text-mute hover:bg-white/5">{table.names[table.next[s][x]]}</button>
                    </td>
                  ))}
                  {[0, 1].map((x) => (
                    <td key={x} className="px-1">
                      <button type="button" onClick={() => edit(s, x, "out")} className={cn("rounded px-2 py-0.5 hover:bg-white/5", table.out[s][x] ? "text-[#fb923c]" : "text-dim")}>{table.out[s][x]}</button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {final && (
            <div className="mt-3 border-t border-line pt-3">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-dim">{tf("Reduced: {a} → {b} states", { a: n, b: cls.length })}</div>
              <table className="text-center font-mono text-[13px]" dir="ltr">
                <tbody>
                  {cls.map((g, k) => (
                    <tr key={k}>
                      <td className="px-2 py-0.5 font-bold text-good">{g.map((s) => table.names[s]).join("")}</td>
                      <td className="px-2 text-mute">{cls[rep(table.next[g[0]][0])].map((s) => table.names[s]).join("")}</td>
                      <td className="px-2 text-mute">{cls[rep(table.next[g[0]][1])].map((s) => table.names[s]).join("")}</td>
                      <td className="px-2 text-dim">{table.out[g[0]].join(" ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <Panel title={view === "imp" ? t("Implication table") : t("Partition method")} right={<Segmented value={view} onChange={setView} color={O} options={[{ value: "imp", label: t("Implication table") }, { value: "part", label: t("Partitioning") }]} />}>
          {view === "imp" ? (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {Array.from({ length: imp.passes + 1 }, (_, k) => (
                  <Button key={k} className="!px-2.5 !py-1 !text-xs" active={shownPass === k} onClick={() => setPass(k)}>
                    {k === 0 ? t("Pass 0 · outputs") : tf("Pass {k}", { k })}
                  </Button>
                ))}
              </div>
              <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-[auto_1fr]">
                <table className="block max-w-full overflow-x-auto font-mono text-[12px]" dir="ltr">
                  <tbody>
                    {Array.from({ length: n - 1 }, (_, r) => {
                      const j = r + 1;
                      return (
                        <tr key={j}>
                          <td className="pe-1 text-end font-bold text-ink">{table.names[j]}</td>
                          {Array.from({ length: n - 1 }, (_, i) => {
                            if (i >= j) return <td key={i} />;
                            const c = cell(i, j);
                            const x = isCrossed(i, j);
                            const sel = focus && focus[0] === i && focus[1] === j;
                            const impliedByFocus = f?.implied.some(([a, b]) => a === i && b === j);
                            return (
                              <td key={i} className="p-0.5">
                                <button
                                  type="button"
                                  onClick={() => setFocus(sel ? null : [i, j])}
                                  className={cn(
                                    "flex h-12 w-14 flex-col items-center justify-center rounded border text-[10px] leading-tight",
                                    x ? "border-bad/40 bg-bad/10 text-bad/80" : final ? "border-good/50 bg-good/10 text-good" : "border-line bg-raised text-mute",
                                    sel && "ring-2 ring-[#fb923c]",
                                    impliedByFocus && "ring-2 ring-[#fbbf24]",
                                  )}
                                >
                                  {x ? <span className="text-lg font-bold">✕</span> : c.implied.length ? c.implied.map(([a, b]) => <span key={`${a}${b}`}>{table.names[a]}{table.names[b]}</span>) : <span className="text-base">✓</span>}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    <tr>
                      <td />
                      {Array.from({ length: n - 1 }, (_, i) => <td key={i} className="text-center font-bold text-ink">{table.names[i]}</td>)}
                    </tr>
                  </tbody>
                </table>
                <div className="text-[13px] leading-relaxed text-mute">
                  {f ? (
                    <p>
                      {f.crossed === 0
                        ? tf("{a} and {b} give different outputs for the same input, so they can never be equivalent.", { a: table.names[f.i], b: table.names[f.j] })
                        : f.implied.length === 0
                          ? tf("{a} and {b} have equal outputs and go to the same next states: equivalent outright.", { a: table.names[f.i], b: table.names[f.j] })
                          : tf("{a} ≡ {b} only if every pair written in the cell is also equivalent (outlined in yellow). The cell is crossed out in the pass after one of those pairs is.", { a: table.names[f.i], b: table.names[f.j] })}
                      {f.crossed !== null && f.crossed > 0 && " " + tf("Crossed in pass {k}.", { k: f.crossed })}
                    </p>
                  ) : (
                    <p>{t("Each cell compares two states. Pass 0 crosses out pairs whose outputs differ; every later pass crosses out a cell if any pair it depends on is already crossed. When a pass changes nothing, the cells still standing are equivalent pairs. Click a cell to see what it depends on.")}</p>
                  )}
                  {final && <p className="mt-2 font-semibold text-good">{tf("Equivalent classes: {c}", { c: cls.map((g) => "(" + g.map((s) => table.names[s]).join("") + ")").join(" ") })}</p>}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              {parts.map((p, k) => (
                <div key={k} className="flex flex-wrap items-center gap-2">
                  <span className="w-10 font-mono text-[13px] text-dim">P{k}</span>
                  {p.map((g) => (
                    <span key={g.join()} className={cn("rounded-md border px-2 py-1 font-mono text-sm", k === parts.length - 1 ? "border-good/50 text-good" : "border-line text-ink")} dir="ltr">
                      ({g.map((s) => table.names[s]).join("")})
                    </span>
                  ))}
                </div>
              ))}
              <p className="pt-1 text-[13px] leading-relaxed text-mute">
                {t("P0 groups states by their output rows. Each next partition splits a block whenever two of its states send the same input to different blocks. When a split changes nothing, each block is one state of the reduced machine — the same answer the implication table reaches.")}
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
