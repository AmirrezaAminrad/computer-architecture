import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Callout, Panel, Segmented, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import {
  MANO_PRESETS,
  MEANING,
  assemble,
  cloneMano,
  deviceTick,
  disasm,
  feedInput,
  h3,
  h4,
  reset,
  run,
  step,
  type AsmErr,
  type Assembly,
  type Mano,
  type Phase,
  type Tick,
} from "../../lib/mano";
import { cn } from "../../utils/cn";
import { useStore as useSim } from "@lds/lib/store";

/* Mano's Basic Computer: the machine (3.7) and its two-pass assembler (3.8) share one program. */

export interface ManoProg {
  id: string; // preset id, or "custom" once edited
  src: string;
  setPreset: (id: string) => void;
  setSrc: (src: string) => void;
}

const C = "#a78bfa";
const PHASE_COLOR: Record<Phase, string> = {
  fetch: "#38bdf8",
  decode: "#a78bfa",
  indirect: "#fbbf24",
  execute: "#34d399",
  interrupt: "#fb7185",
  halted: "#62709b",
};
const PHASE_NAME: Record<Phase, string> = {
  fetch: "Fetch",
  decode: "Decode",
  indirect: "Effective address",
  execute: "Execute",
  interrupt: "Interrupt cycle",
  halted: "Halted",
};
const ERR_TEXT: Record<AsmErr, string> = {
  "bad-label": "a label must start with a letter",
  "dup-label": "label defined twice",
  "unknown-op": "unknown instruction",
  "missing-operand": "operand missing",
  "extra-operand": "unexpected operand",
  "unknown-symbol": "symbol not in the table",
  "bad-number": "bad number",
  "lc-overflow": "past the end of memory (FFF)",
};

const signed = (v: number) => (v & 0x8000 ? v - 0x10000 : v);

function PresetPicker({ prog }: { prog: ManoProg }) {
  const { t } = useLang();
  const preset = MANO_PRESETS.find((p) => p.id === prog.id);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {MANO_PRESETS.map((p) => (
          <Button key={p.id} className="!px-2.5 !py-1 !text-xs" active={prog.id === p.id} onClick={() => prog.setPreset(p.id)}>
            {t(p.name)}
          </Button>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-dim">{preset ? t(preset.blurb) : t("Your own program.")}</p>
      {preset?.expect && (
        // the Logic Sim workbench runs the same (unedited) program on a gate-level Basic Computer
        <Button className="!px-2.5 !py-1 !text-xs" onClick={() => { useSim.getState().openExample("ca-mano-" + preset.id); window.location.hash = "/sim"; }}>
          {t("Run it on the gate-level circuit")}
        </Button>
      )}
    </div>
  );
}

function ErrorList({ asm }: { asm: Assembly }) {
  const { tf, ts } = useLang();
  if (!asm.errors.length) return null;
  return (
    <ul className="space-y-0.5 text-xs text-bad">
      {asm.errors.slice(0, 4).map((e, i) => (
        <li key={i}>
          {tf("line {n}: {msg}", { n: e.line, msg: ts(ERR_TEXT[e.code]) })} {e.arg && <span className="font-mono" dir="ltr">({e.arg})</span>}
        </li>
      ))}
    </ul>
  );
}

/* ───────────── 3.7 the machine ───────────── */

interface RunState {
  m: Mano;
  ticks: Tick[]; // clocks of the instruction in flight (or just finished)
  cur: number | null; // address of that instruction
}

export function ManoMachine({ prog }: { prog: ManoProg }) {
  const { t, ts, tf } = useLang();
  const preset = MANO_PRESETS.find((p) => p.id === prog.id);
  const asm = useMemo(() => assemble(prog.src), [prog.src]);
  const fresh = (): RunState => ({ m: reset(asm.mem, { PC: asm.start ?? 0, ...preset?.init }), ticks: [], cur: null });
  const [st, setSt] = useState<RunState>(fresh);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(450);
  const listRef = useRef<HTMLDivElement>(null);
  const { m } = st;

  useEffect(() => {
    setSt(fresh());
    setRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asm]);

  const advance = (s: RunState): RunState => {
    const { next, tick } = step(s.m);
    deviceTick(next);
    const fresh = !s.ticks.length || s.ticks[s.ticks.length - 1].done;
    return { m: next, ticks: fresh ? [tick] : [...s.ticks, tick], cur: tick.t === 0 && tick.phase === "fetch" ? next.AR : fresh ? null : s.cur };
  };
  const clockOnce = () => setSt((s) => (s.m.S ? advance(s) : s));
  const instr = () =>
    setSt((s) => {
      let n = advance(s);
      for (let g = 0; n.m.S && !n.ticks[n.ticks.length - 1].done && g < 8; g++) n = advance(n);
      return n;
    });
  const toEnd = () =>
    setSt((s) => {
      const mm = cloneMano(s.m);
      run(mm, 50_000);
      return { m: mm, ticks: [], cur: null };
    });

  useEffect(() => {
    if (!running) return;
    if (!m.S) return setRunning(false);
    const id = window.setTimeout(clockOnce, speed);
    return () => window.clearTimeout(id);
  }, [running, st, speed]);

  // keep the next instruction visible in the listing
  useEffect(() => {
    const box = listRef.current;
    const row = box?.querySelector<HTMLElement>(`[data-lc="${m.PC}"]`);
    if (box && row) box.scrollTop = row.offsetTop - box.clientHeight / 2;
  }, [m.PC]);

  const last = st.ticks[st.ticks.length - 1] ?? null;
  const phase: Phase = !m.S ? "halted" : last?.phase ?? "fetch";
  const changed = new Set(last?.changed ?? []);
  const words = asm.lines.filter((l) => l.lc !== null);
  const watch = preset?.watch.length ? preset.watch : asm.symbols.slice(0, 4).map((s) => s.name);
  const symAddr = new Map(asm.symbols.map((s) => [s.name, s.addr]));
  const nextT = m.R && m.SC < 3 ? `RT${m.SC}` : `T${m.SC}`;

  const reg = (name: keyof Mano, bits: number) => {
    const v = m[name] as number;
    const hot = changed.has(name);
    return (
      <div key={name} className={cn("rounded-lg border px-2.5 py-1.5 transition-colors", hot ? "border-cpu/70 bg-cpu/15" : "border-line bg-bg/40")}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-bold text-cpu">{name}</span>
          <span className="font-mono text-[10px] text-dim">{bits}b</span>
        </div>
        <div key={`${v}-${m.clocks}`} className={cn("font-mono text-base font-semibold text-ink", hot && "pop")}>
          {bits === 8 ? v.toString(16).toUpperCase().padStart(2, "0") : bits === 12 ? h3(v) : h4(v)}
        </div>
      </div>
    );
  };
  const flag = (name: keyof Mano) => {
    const v = m[name] as number;
    return (
      <span key={name} className={cn("rounded-md border px-2 py-0.5 font-mono text-xs font-bold transition-colors", changed.has(name) && "pop", v ? "border-good/60 bg-good/15 text-good" : "border-line text-dim")}>
        {name}={v}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <PresetPicker prog={prog} />

      <div className="grid items-start grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-5">
          <Panel
            title={t("Timing and control")}
            right={<Tag color={PHASE_COLOR[phase]}>{t(PHASE_NAME[phase])}</Tag>}
            bodyClassName="space-y-4"
          >
            {/* the two cycles */}
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" dir="ltr">
              <div className={cn("rounded-xl border p-2", phase !== "interrupt" ? "border-line bg-bg/40" : "border-line/50 opacity-60")}>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-dim">{t("Instruction cycle (R = 0)")}</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["fetch", "decode", "indirect", "execute"] as Phase[]).map((p, i) => (
                    <div
                      key={p}
                      className="rounded-lg border px-1.5 py-1 text-center transition-all duration-300"
                      style={phase === p ? { borderColor: PHASE_COLOR[p], background: PHASE_COLOR[p] + "22" } : { borderColor: "#223052" }}
                    >
                      <div className="text-[11px] font-bold" style={{ color: phase === p ? PHASE_COLOR[p] : "#98a4cb" }}>{t(PHASE_NAME[p])}</div>
                      <div className="font-mono text-[10px] text-dim">{["T0–T1", "T2", "T3", "T3–T6"][i]}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className={cn("rounded-xl border p-2", phase === "interrupt" ? "border-bad/60 bg-bad/10" : "border-line bg-bg/40")}>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-dim">{t("Interrupt cycle (R = 1)")}</div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                  {["RT0 TR←PC", "RT1 M[0]←TR", "RT2 PC←1"].map((s, i) => (
                    <div key={s} className={cn("rounded-lg border px-1 py-1 text-center", phase === "interrupt" && last?.t === i ? "border-bad text-bad" : "border-line text-dim")}>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* T0…T6 */}
            <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
              {[0, 1, 2, 3, 4, 5, 6].map((k) => {
                const ran = st.ticks.some((x) => x.t === k);
                const isLast = last?.t === k;
                return (
                  <span
                    key={k}
                    className={cn(
                      "rounded-md border px-2 py-0.5 font-mono text-xs font-bold transition-all",
                      isLast ? "scale-105 border-cpu bg-cpu/20 text-ink" : ran ? "border-cpu/40 text-mute" : "border-line text-dim",
                    )}
                  >
                    T{k}
                  </span>
                );
              })}
              <span className="ms-auto text-xs text-dim">
                {m.S ? tf("next clock: {t}", { t: nextT }) : t("halted (S = 0)")}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" color={C} onClick={clockOnce} disabled={!m.S || asm.errors.length > 0}>{t("Clock ▸")}</Button>
              <Button onClick={instr} disabled={!m.S || asm.errors.length > 0}>{t("Instruction »")}</Button>
              <Button onClick={() => setRunning((r) => !r)} active={running} disabled={!m.S || asm.errors.length > 0}>{running ? t("‖ Pause") : t("▶ Run")}</Button>
              <Button onClick={toEnd} disabled={!m.S || asm.errors.length > 0}>{t("Run to HLT ⏭")}</Button>
              <Button variant="ghost" onClick={() => { setRunning(false); setSt(fresh()); }}>{t("↺ Reset")}</Button>
              <Segmented className="ms-auto" value={speed} onChange={setSpeed} color={C} options={[{ value: 900, label: t("slow") }, { value: 450, label: t("normal") }, { value: 90, label: t("fast") }]} />
            </div>

            {/* register transfers of the instruction in flight */}
            <div className="overflow-x-auto rounded-xl border border-line bg-bg/50">
              <table className="w-full min-w-[520px] font-mono text-xs" dir="ltr">
                <tbody>
                  {st.ticks.length === 0 && (
                    <tr>
                      <td className="px-3 py-2.5 text-start font-sans text-dim" dir="auto">
                        {m.clocks ? tf("{n} clocks, {k} instructions so far.", { n: m.clocks, k: m.instrs }) : t("Press Clock: each press is one pulse of the sequence counter (T0, T1, …).")}
                      </td>
                    </tr>
                  )}
                  {st.ticks.map((x, i) => (
                    <tr key={i} className={cn("border-b border-line/40 last:border-0", i === st.ticks.length - 1 && "bg-cpu/10")}>
                      <td className="w-24 px-3 py-1.5 font-bold" style={{ color: PHASE_COLOR[x.phase] }}>{x.cond}</td>
                      <td className="px-2 py-1.5 text-ink">{x.rtl.join(",  ")}</td>
                      <td className="px-2 py-1.5 text-end text-[10px] text-dim">{x.signals.join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-mute">
              <span>{t("IR holds")}</span>
              <span className="font-mono text-sm text-ink" dir="ltr">{h4(m.IR)} = {disasm(m.IR)}</span>
              <span className="font-mono text-dim" dir="ltr">{MEANING[disasm(m.IR).split(" ")[0]] ?? ""}</span>
            </div>
          </Panel>

          <Panel title={t("Registers and flip-flops")} bodyClassName="space-y-3">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" dir="ltr">
              {reg("AR", 12)}
              {reg("PC", 12)}
              {reg("DR", 16)}
              {reg("AC", 16)}
              {reg("IR", 16)}
              {reg("TR", 16)}
              {reg("INPR", 8)}
              {reg("OUTR", 8)}
              <div className="rounded-lg border border-line bg-bg/40 px-2.5 py-1.5">
                <div className="font-mono text-xs font-bold text-cpu">SC</div>
                <div className="font-mono text-base font-semibold text-ink">{m.SC}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
              {(["I", "E", "R", "IEN", "FGI", "FGO", "S"] as const).map(flag)}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-mute">
              <label className="flex items-center gap-2">
                {t("Keyboard:")}
                <input
                  maxLength={1}
                  value=""
                  onChange={(e) => {
                    const c = e.target.value.charCodeAt(0);
                    if (!Number.isNaN(c)) setSt((s) => { const mm = cloneMano(s.m); feedInput(mm, c); return { ...s, m: mm }; });
                  }}
                  placeholder={ts("type a key")}
                  className="w-24 rounded-md border border-line bg-bg/70 px-2 py-1 font-mono text-ink outline-none focus:border-cpu"
                  aria-label={ts("Type a key to set INPR and FGI")}
                />
              </label>
              <span>
                {t("Printer:")} <span className="font-mono text-ink" dir="ltr">{m.out.length ? m.out.map((c) => String.fromCharCode(c)).join("") : "—"}</span>
              </span>
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title={t("Memory (assembled program)")} bodyClassName="p-2 sm:p-3">
            <div ref={listRef} className="relative max-h-80 overflow-y-auto" dir="ltr">
              <table className="w-full font-mono text-[11px]">
                <tbody>
                  {words.map((l) => {
                    const pc = m.PC === l.lc && m.S;
                    const cur = st.cur === l.lc && st.ticks.length > 0;
                    const wrote = changed.has(`M[${h3(l.lc!)}]`);
                    return (
                      <tr key={l.line} data-lc={l.lc} className={cn("transition-colors", cur ? "bg-cpu/20" : pc ? "bg-white/5" : "", wrote && "bg-good/15")}>
                        <td className="w-7 ps-1 text-sky-400">{pc ? "PC▸" : ""}</td>
                        <td className="w-9 text-dim">{h3(l.lc!)}</td>
                        <td className={cn("w-11", wrote ? "text-good" : "text-mute")}>{h4(m.mem[l.lc!])}</td>
                        <td className={cn("whitespace-pre py-0.5", cur ? "text-ink" : "text-mute")}>{l.text.trim()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
          {watch.length > 0 && (
            <Panel title={t("Watched words")} bodyClassName="space-y-1.5">
              {watch.map((name) => {
                const a = symAddr.get(name);
                if (a === undefined) return null;
                const v = m.mem[a];
                return (
                  <div key={name} className="flex items-baseline justify-between rounded-lg border border-line bg-bg/40 px-3 py-1.5 font-mono text-sm" dir="ltr">
                    <span className="font-bold text-cpu">{name}</span>
                    <span className="text-[10px] text-dim">M[{h3(a)}]</span>
                    <span className="text-ink">{h4(v)}</span>
                    <span className="w-14 text-end text-mute">{signed(v)}</span>
                  </div>
                );
              })}
            </Panel>
          )}
          <ErrorList asm={asm} />
        </div>
      </div>

      <Callout title={t("Why the interrupt test sits in T3 and later")} tone="note">
        {t("During T0–T2 the machine is in the middle of fetching, so a request then would be lost. From T3 on, the control logic computes IEN·(FGI + FGO) every clock; if it is 1, R is set and the next T0 starts the interrupt cycle instead of a fetch. That cycle saves PC in M[0], jumps to 1 and clears IEN so the service routine is not interrupted itself. An idle printer keeps FGO = 1, which is why the interrupt preset starts with FGO = 0.")}
      </Callout>
    </div>
  );
}

/* ───────────── 3.8 the assembler ───────────── */

export function ManoAssembler({ prog, onRun }: { prog: ManoProg; onRun: () => void }) {
  const { t, ts, tf } = useLang();
  const asm = useMemo(() => assemble(prog.src), [prog.src]);
  const rows = asm.lines.filter((l) => l.kind !== "blank" || l.label);
  const N = rows.length;
  const [cursor, setCursor] = useState(2 * N); // 0…N: pass 1, N…2N: pass 2
  useEffect(() => setCursor(2 * N), [prog.src, N]);
  const pass = cursor < N ? 1 : 2;
  const p1 = Math.min(cursor, N); // rows scanned by pass 1
  const p2 = Math.max(0, cursor - N); // rows translated by pass 2
  const endIdx = rows.findIndex((l) => l.kind === "end");
  const seen = (i: number) => (endIdx < 0 || i <= endIdx);

  // pass-1 location counter per row
  const lcs: (number | null)[] = [];
  {
    let lc = 0;
    for (const l of rows) {
      if (l.kind === "org") {
        const v = parseInt(l.text.trim().split(/\s+/)[1] ?? "", 16);
        if (!Number.isNaN(v)) lc = v;
        lcs.push(null);
      } else if (l.kind === "end" || l.kind === "blank") lcs.push(null);
      else lcs.push(lc++);
    }
  }
  const symsSoFar = asm.symbols.filter((s) => rows.findIndex((r) => r.line === s.line) < p1);
  const big = N > 40;

  const stepBtn = (d: number) => setCursor((c) => Math.max(0, Math.min(2 * N, c + d)));

  return (
    <div className="space-y-5">
      <PresetPicker prog={prog} />
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title={t("Source program")} bodyClassName="space-y-2">
          <textarea
            value={prog.src}
            onChange={(e) => prog.setSrc(e.target.value)}
            spellCheck={false}
            wrap="off"
            dir="ltr"
            rows={Math.min(16, Math.max(8, prog.src.split("\n").length + 1))}
            aria-label={ts("Assembly source")}
            className="w-full resize-y whitespace-pre rounded-xl border border-line bg-bg/70 p-3 font-mono text-[13px] leading-6 text-ink outline-none focus:border-cpu"
          />
          <ErrorList asm={asm} />
          <p className="text-[11px] leading-relaxed text-dim">
            {t("One instruction per line: an optional label ending in a comma, then a memory-reference instruction with a symbol (and I for indirect), a register or I/O instruction, or ORG / DEC / HEX / END. Text after / is a comment.")}
          </p>
        </Panel>

        <Panel
          title={pass === 1 ? t("Pass 1: location counter → symbol table") : t("Pass 2: translate to machine code")}
          right={<Tag color={C}>{cursor >= 2 * N ? t("done") : tf("line {n} of {total}", { n: (cursor % N) + 1, total: N })}</Tag>}
          bodyClassName="space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setCursor(0)}>{t("⏮ Start pass 1")}</Button>
            <Button variant="primary" color={C} onClick={() => stepBtn(1)} disabled={cursor >= 2 * N}>{t("Next line ▸")}</Button>
            <Button onClick={() => stepBtn(big ? 10 : 3)} disabled={cursor >= 2 * N}>{big ? "+10" : "+3"}</Button>
            <Button onClick={() => setCursor(2 * N)}>{t("Finish ⏭")}</Button>
            <Button className="ms-auto" onClick={onRun} disabled={asm.errors.length > 0}>{t("Run it in 3.7 ↑")}</Button>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-xl border border-line bg-bg/40" dir="ltr">
            <table className="w-full font-mono text-[11px]">
              <thead className="sticky top-0 bg-surface text-[10px] uppercase tracking-widest text-dim">
                <tr>
                  <th className="px-2 py-1 text-start">LC</th>
                  <th className="px-2 py-1 text-start">{t("source")}</th>
                  <th className="px-2 py-1 text-start">{pass === 2 ? "I · opcode · address" : ""}</th>
                  <th className="px-2 py-1 text-start">hex</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((l, i) => {
                  const scanned = i < p1 && seen(i);
                  const done2 = i < p2 && seen(i);
                  const active = pass === 1 ? i === cursor : i === cursor - N;
                  const f = l.fields;
                  return (
                    <tr key={l.line} className={cn("border-b border-line/30", active && "bg-cpu/20", !seen(i) && "opacity-30")}>
                      <td className="w-10 px-2 py-0.5 text-dim">{scanned && lcs[i] !== null ? h3(lcs[i]!) : ""}</td>
                      <td className={cn("whitespace-pre px-2 py-0.5", l.label && scanned ? "text-ink" : "text-mute")}>{l.text.trim()}</td>
                      <td className="px-2 py-0.5 text-dim">
                        {done2 && f ? (
                          <>
                            <span className="text-amber-300">{f.i}</span> <span className="text-sky-400">{f.opcode.toString(2).padStart(3, "0")}</span>{" "}
                            <span className="text-emerald-400">{f.addr.toString(2).padStart(12, "0")}</span>
                          </>
                        ) : done2 && l.code !== null ? (
                          <span>{l.kind === "data" ? l.op : l.kind === "rri" ? "0111 · register" : "1111 · I/O"}</span>
                        ) : null}
                      </td>
                      <td className="w-12 px-2 py-0.5 font-semibold text-ink">{done2 && l.code !== null ? h4(l.code) : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Address-symbol table")}</div>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {symsSoFar.length === 0 && <span className="text-xs text-dim" dir="auto">{t("empty: pass 1 fills it")}</span>}
              {symsSoFar.map((s) => (
                <span key={s.name} className="rise-in rounded-md border border-cpu/40 bg-cpu/10 px-2 py-0.5 font-mono text-xs">
                  <b className="text-cpu">{s.name}</b> <span className="text-ink">{h3(s.addr)}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-mute">
            {pass === 1
              ? t("Pass 1 generates no code. It only counts: ORG sets the location counter, every other line that takes a word adds one, and a label is recorded with the counter's current value. A forward reference such as LDA A works only because of this first pass.")
              : t("Pass 2 starts again from the top. Each memory-reference line is opcode (3 bits) + address from the symbol table (12 bits) + I in bit 15; register and I/O instructions are fixed 16-bit codes; DEC and HEX become data words.")}
          </p>
        </Panel>
      </div>
    </div>
  );
}
