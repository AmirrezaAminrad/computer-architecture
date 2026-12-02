import { useState } from "react";
import { Button, Panel, Segmented, Stat, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { delayLoads, fillDelaySlots, predict, type PInstr, type Predictor } from "../../lib/pipe-ext";
import { cn } from "../../utils/cn";
import { SpaceTime, type STRow } from "./SpaceTime";

const G = "#34d399";
const I = (text: string, writes: string[], reads: string[], extra: Partial<PInstr> = {}): PInstr => ({ text, writes, reads, ...extra });

const BRANCH_PROGS: { id: string; name: string; prog: PInstr[] }[] = [
  {
    id: "indep",
    name: "Independent work before the branch",
    prog: [
      I("Load R1 ← M[A]", ["R1"], []),
      I("Increment R2", ["R2"], ["R2"]),
      I("Add R3 ← R3 + R4", ["R3"], ["R3", "R4"]),
      I("Subtract R6 ← R6 − R5", ["R6"], ["R6", "R5"]),
      I("Branch to X", [], [], { branch: true }),
    ],
  },
  {
    id: "dep",
    name: "Branch tests a value computed just before",
    prog: [
      I("Load R1 ← M[A]", ["R1"], []),
      I("Add R3 ← R3 + R4", ["R3"], ["R3", "R4"]),
      I("Decrement R2", ["R2"], ["R2"]),
      I("Branch to X if R2 = 0", [], ["R2"], { branch: true }),
    ],
  },
];
const LOAD_PROG = [
  I("Load R1 ← M[A]", ["R1"], [], { load: true }),
  I("Load R2 ← M[B]", ["R2"], [], { load: true }),
  I("Add R3 ← R1 + R2", ["R3"], ["R1", "R2"]),
  I("Store M[C] ← R3", [], ["R3"]),
];

const rowsOf = (prog: PInstr[], lab: (p: PInstr) => string): STRow[] =>
  prog.map((p, i) => ({ label: lab(p), start: i, cells: ["I", "A", "E"], dim: p.text === "No-operation" }));
const IAE = (c: string) => ({ I: "#38bdf8", A: "#a78bfa", E: "#34d399" })[c] ?? "#62709b";

function DelayedBranch() {
  const { t, tf } = useLang();
  const [pid, setPid] = useState("indep");
  const [slots, setSlots] = useState(2);
  const prog = BRANCH_PROGS.find((p) => p.id === pid)!.prog;
  const r = fillDelaySlots(prog, slots);
  const lab = (p: PInstr) => (p.text === "No-operation" ? "NOP" : p.text);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={pid} onChange={setPid} color={G} options={BRANCH_PROGS.map((p) => ({ value: p.id, label: t(p.name) }))} />
        <Segmented value={slots} onChange={setSlots} color={G} options={[{ value: 1, label: t("1 delay slot") }, { value: 2, label: t("2 delay slots") }]} />
      </div>
      <div className="grid items-start grid-cols-1 gap-4 xl:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-mute">
            <span>{t("Compiler inserts no-ops")}</span>
            <Tag color="#fb7185">{tf("{n} clocks", { n: r.withNops.length + 2 })}</Tag>
          </div>
          <SpaceTime rows={rowsOf(r.withNops, lab)} colorOf={IAE} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-mute">
            <span>{tf("Compiler moves {n} instruction(s) into the slots", { n: r.moved })}</span>
            <Tag color={G}>{tf("{n} clocks", { n: r.filled.length + 2 })}</Tag>
          </div>
          <SpaceTime rows={rowsOf(r.filled, lab)} colorOf={IAE} />
        </div>
      </div>
      <p className="text-xs leading-relaxed text-mute">
        {t("In this three-segment pipeline (I: fetch, A: decode and ALU, E: execute) the branch target is known only after the branch's own segments, so the instructions right behind it are fetched anyway. A delayed branch makes that official: the hardware always executes the next slot(s), and the compiler fills them with earlier instructions the branch does not depend on. When everything before the branch feeds the branch, only no-ops are left.")}
      </p>
    </div>
  );
}

function DelayedLoad() {
  const { t, tf } = useLang();
  const [fix, setFix] = useState(true);
  const prog = fix ? delayLoads(LOAD_PROG) : LOAD_PROG;
  const lab = (p: PInstr) => (p.text === "No-operation" ? "NOP" : p.text);
  return (
    <div className="space-y-4">
      <Segmented value={fix ? 1 : 0} onChange={(v) => setFix(v === 1)} color={G} options={[{ value: 0, label: t("as written") }, { value: 1, label: t("with delayed load") }]} />
      <SpaceTime rows={rowsOf(prog, lab)} colorOf={IAE} />
      <p className={cn("text-xs leading-relaxed", fix ? "text-mute" : "text-bad")}>
        {fix
          ? tf("A no-op after the second load gives its data one more clock to arrive before the add needs it: {n} clocks, and correct.", { n: prog.length + 2 })
          : t("Conflict: R2 is still being loaded in the E segment of the second load while the add already needs it. Without hardware interlocks the result is wrong.")}
      </p>
    </div>
  );
}

const TRACES: { name: string; v: string }[] = [
  { name: "Loop of 4", v: "TTTNTTTNTTTNTTTN" },
  { name: "Alternating", v: "TNTNTNTNTNTN" },
  { name: "Mostly taken", v: "TTTTTTNTTTTTTTNT" },
];
const STATE_NAME = ["strong N", "weak N", "weak T", "strong T"];

function Prediction() {
  const { t, tf } = useLang();
  const [trace, setTrace] = useState("TTTNTTTNTTTNTTTN");
  const [kind, setKind] = useState<Predictor>("2bit");
  const outcomes = trace.split("").map((c) => c === "T");
  const steps = predict(outcomes, kind);
  const score = (k: Predictor) => predict(outcomes, k).filter((s) => s.hit).length;
  const after = kind === "2bit" ? predict(outcomes, "2bit").reduce((s, x) => (x.actual ? Math.min(3, s + 1) : Math.max(0, s - 1)), 0) : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {TRACES.map((x) => (
          <Button key={x.v} className="!px-2.5 !py-1 !text-xs" active={trace === x.v} onClick={() => setTrace(x.v)}>{t(x.name)}</Button>
        ))}
        <Button className="!px-2 !py-1 !text-xs" onClick={() => setTrace((s) => (s + "T").slice(0, 24))}>+T</Button>
        <Button className="!px-2 !py-1 !text-xs" onClick={() => setTrace((s) => (s + "N").slice(0, 24))}>+N</Button>
        <Button variant="ghost" className="!px-2 !py-1 !text-xs" onClick={() => setTrace((s) => s.slice(0, -1))}>⌫</Button>
        <Segmented className="ms-auto" value={kind} onChange={setKind} color={G} options={[{ value: "2bit", label: t("2-bit counter") }, { value: "1bit", label: t("1-bit") }, { value: "nt", label: t("always not-taken") }]} />
      </div>
      <p className="text-[11px] text-dim">{t("Click an outcome to flip it.")}</p>
      <div className="overflow-x-auto" dir="ltr">
        <table className="border-separate border-spacing-[3px] font-mono text-xs">
          <tbody>
            <tr>
              <td className="pe-2 text-end text-dim">{t("actual")}</td>
              {steps.map((s, i) => (
                <td key={i}>
                  <button type="button" onClick={() => setTrace((tr) => tr.slice(0, i) + (tr[i] === "T" ? "N" : "T") + tr.slice(i + 1))} className={cn("h-6 w-6 rounded border", s.actual ? "border-good/60 text-good" : "border-line text-mute")}>
                    {s.actual ? "T" : "N"}
                  </button>
                </td>
              ))}
            </tr>
            {kind !== "nt" && (
              <tr>
                <td className="pe-2 text-end text-dim">{t("state")}</td>
                {steps.map((s, i) => <td key={i} className="text-center text-dim">{kind === "2bit" ? s.state.toString(2).padStart(2, "0") : s.state}</td>)}
              </tr>
            )}
            <tr>
              <td className="pe-2 text-end text-dim">{t("predicted")}</td>
              {steps.map((s, i) => (
                <td key={i} className={cn("h-6 w-6 rounded text-center", s.hit ? "bg-good/15 text-good" : "bg-bad/15 text-bad")}>{s.pred ? "T" : "N"}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="grid grid-cols-3 gap-2">
          {(["2bit", "1bit", "nt"] as Predictor[]).map((k) => (
            <Stat key={k} label={k === "2bit" ? t("2-bit counter") : k === "1bit" ? t("1-bit") : t("always not-taken")} value={<span dir="ltr">{outcomes.length ? `${Math.round((100 * score(k)) / outcomes.length)}%` : "—"}</span>} color={k === kind ? G : undefined} sub={tf("{h} of {n} right", { h: score(k), n: outcomes.length })} />
          ))}
        </div>
        {kind === "2bit" && (
          <div className="flex items-center justify-between gap-1" dir="ltr">
            {STATE_NAME.map((nm, i) => (
              <div key={nm} className="flex items-center gap-1">
                {i > 0 && <span className="text-[10px] text-dim">⇄</span>}
                <div className={cn("rounded-lg border px-2 py-1 text-center", i === after ? "border-pipe bg-pipe/15" : "border-line")}>
                  <div className="font-mono text-xs text-ink">{i.toString(2).padStart(2, "0")}</div>
                  <div className="text-[9px] text-mute" dir="auto">{t(nm)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="text-xs leading-relaxed text-mute">
        {t("A 2-bit saturating counter moves one step toward T on a taken branch and toward N on a not-taken one, and predicts from its upper bit. A single surprise, like a loop's exit, nudges it but does not flip the next prediction, so a loop costs one miss per exit instead of two. Real CPUs keep such counters in a table indexed by the branch address, next to a branch target buffer that remembers where taken branches go so fetch can follow them at once.")}
      </p>
    </div>
  );
}

export function BranchHandling() {
  const { t } = useLang();
  const [tab, setTab] = useState<"delay" | "load" | "pred">("delay");
  return (
    <Panel
      title={t("Handling branches and loads")}
      right={<Segmented value={tab} onChange={setTab} color={G} options={[{ value: "delay", label: t("Delayed branch") }, { value: "load", label: t("Delayed load") }, { value: "pred", label: t("Branch prediction") }]} />}
    >
      {tab === "delay" ? <DelayedBranch /> : tab === "load" ? <DelayedLoad /> : <Prediction />}
    </Panel>
  );
}
