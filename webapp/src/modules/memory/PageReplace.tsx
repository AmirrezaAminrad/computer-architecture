import { useMemo, useState } from "react";
import { Button, Panel, Segmented, Slider, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { parseRefs, runPaging, type PageAlgo } from "../../lib/paging";
import { cn } from "../../utils/cn";

const ALGOS: { id: PageAlgo; c: string }[] = [
  { id: "fifo", c: "#fb923c" },
  { id: "lru", c: "#fbbf24" },
  { id: "opt", c: "#34d399" },
  { id: "lfu", c: "#a78bfa" },
];
const PRESETS = [
  { name: "Classic 20 references", refs: "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1", frames: 3 },
  { name: "Belady's anomaly", refs: "1 2 3 4 1 2 5 1 2 3 4 5", frames: 3 },
  { name: "Loop one page too big", refs: "1 2 3 4 1 2 3 4 1 2 3 4", frames: 3 },
];

export function PageReplace() {
  const { t, ts, tf } = useLang();
  const [text, setText] = useState(PRESETS[0].refs);
  const [frames, setFrames] = useState(3);
  const [algo, setAlgo] = useState<PageAlgo>("lru");
  const refs = useMemo(() => parseRefs(text), [text]);
  const run = useMemo(() => runPaging(refs, frames, algo), [refs, frames, algo]);
  const table = useMemo(() => ALGOS.map((a) => ({ ...a, f: Array.from({ length: 7 }, (_, n) => runPaging(refs, n + 1, a.id).faults) })), [refs]);
  const anomaly = table.find((a) => a.id === "fifo")!.f.findIndex((v, n, arr) => n > 0 && v > arr[n - 1]);

  return (
    <div className="space-y-5">
      <Panel title={t("Reference string")} bodyClassName="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button key={p.name} className="!px-2.5 !py-1 !text-xs" active={text === p.refs} onClick={() => { setText(p.refs); setFrames(p.frames); }}>
              {t(p.name)}
            </Button>
          ))}
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          dir="ltr"
          spellCheck={false}
          aria-label={ts("Page reference string")}
          className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-[13px] text-ink outline-none focus:border-mem"
        />
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <Slider label={t("Frames in memory")} value={frames} min={1} max={7} onChange={setFrames} color="#fbbf24" />
          <Segmented value={algo} onChange={setAlgo} color="#fbbf24" options={ALGOS.map((a) => ({ value: a.id, label: a.id.toUpperCase() }))} />
        </div>
      </Panel>

      <Panel title={tf("{a} with {n} frames", { a: algo.toUpperCase(), n: frames })} right={<Tag color="#fb7185">{tf("{n} page faults", { n: run.faults })}</Tag>}>
        <div dir="ltr" className="overflow-x-auto">
          <table className="border-separate border-spacing-0.5 text-center font-mono text-xs">
            <thead>
              <tr>
                <th className="pe-2 text-start text-[10px] font-semibold uppercase tracking-widest text-dim">{t("page")}</th>
                {run.steps.map((s, i) => (
                  <th key={i} className="h-7 w-7 rounded bg-white/5 font-bold text-ink">{s.page}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: frames }, (_, f) => (
                <tr key={f}>
                  <td className="pe-2 text-start text-[10px] text-dim">F{f}</td>
                  {run.steps.map((s, i) => {
                    const v = s.frames[f];
                    const fresh = !s.hit && s.slot === f;
                    return (
                      <td key={i} className={cn("h-7 w-7 rounded border", fresh ? "border-bad/70 bg-bad/15 font-bold text-bad" : !s.hit ? "border-line text-mute" : s.slot === f ? "border-good/60 bg-good/10 text-good" : "border-line/60 text-dim")}>
                        {v ?? ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td />
                {run.steps.map((s, i) => (
                  <td key={i} className={cn("text-[10px] font-bold", s.hit ? "text-good" : "text-bad")} title={s.victim !== null ? `out: ${s.victim}` : undefined}>
                    {s.hit ? "✓" : s.victim !== null ? `↑${s.victim}` : "F"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-dim">
          {t("Red = page fault, the page is loaded into that frame; ↑n names the page it replaced. Green = hit. FIFO evicts the page loaded longest ago, LRU the one unused for longest, OPT the one needed furthest in the future (needs to see the future, so it is only a yardstick), LFU the one used least often.")}
        </p>
      </Panel>

      <Panel title={t("Faults as memory grows")}>
        <div dir="ltr" className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-center font-mono text-xs">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-dim">
                <th className="py-1 text-start">{t("frames")}</th>
                {Array.from({ length: 7 }, (_, n) => (
                  <th key={n} className={cn("py-1", n + 1 === frames && "text-mem")}>{n + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((a) => (
                <tr key={a.id}>
                  <td className="py-1 text-start font-bold" style={{ color: a.c }}>{a.id.toUpperCase()}</td>
                  {a.f.map((v, n) => {
                    const up = n > 0 && v > a.f[n - 1];
                    return (
                      <td key={n} className={cn("py-1", up ? "rounded bg-bad/20 font-bold text-bad" : "text-mute", n + 1 === frames && !up && "text-ink")}>
                        {v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-dim">
          {anomaly > 0
            ? tf("Belady's anomaly: FIFO makes more faults with {n} frames than with {m}. LRU and OPT never do: the pages they keep with k frames are always a subset of those kept with k + 1 (stack algorithms).", { n: anomaly + 1, m: anomaly })
            : t("More frames normally means fewer faults. Try the Belady preset: FIFO is not a stack algorithm, so adding a frame can make it worse.")}
        </p>
      </Panel>
    </div>
  );
}
