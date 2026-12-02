import { useState } from "react";
import { Panel, Segmented, Slider, Tag, hex } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

/*
 * Logical address = segment (2 bits) | page (3 bits) | word (4 bits).
 * The segment table gives where that segment's pages start in the page table, its length and its access rights;
 * page table[base + page] gives the physical block. Physical address = block | word.
 */
type Right = "R" | "RW" | "RX";
const SEGS: { name: string; base: number; len: number; rights: Right }[] = [
  { name: "code", base: 0, len: 3, rights: "RX" },
  { name: "data", base: 3, len: 4, rights: "RW" },
  { name: "stack", base: 7, len: 2, rights: "RW" },
  { name: "const", base: 9, len: 1, rights: "R" },
];
const PT = [0x12, 0x07, 0x1c, 0x03, 0x0a, 0x15, 0x0e, 0x19, 0x01, 0x10];
const SEG_C = "#a78bfa";
const PG_C = "#fbbf24";
const W_C = "#38bdf8";
const OP_NEEDS = { read: "R", write: "W", exec: "X" } as const;

export function SegmentPage() {
  const { t, ts, tf } = useLang();
  const [seg, setSeg] = useState(1);
  const [page, setPage] = useState(2);
  const [word, setWord] = useState(9);
  const [op, setOp] = useState<keyof typeof OP_NEEDS>("write");
  const s = SEGS[seg];
  const over = page >= s.len;
  const ptIdx = s.base + page;
  const allowed = s.rights.includes(OP_NEEDS[op]);
  const block = over ? null : PT[ptIdx];
  const logical = (seg << 7) | (page << 4) | word;
  const phys = block === null ? null : (block << 4) | word;
  const ok = !over && allowed;

  return (
    <Panel title={t("Segment–page mapping")} right={<Tag color={ok ? "#34d399" : "#fb7185"}>{over ? t("segment overflow") : allowed ? t("access granted") : t("protection fault")}</Tag>} bodyClassName="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label={t("segment")} value={seg} min={0} max={3} onChange={setSeg} format={(v) => `${v} (${ts(SEGS[v].name)})`} color={SEG_C} />
        <Slider label={t("page")} value={page} min={0} max={7} onChange={setPage} color={PG_C} />
        <Slider label={t("word")} value={word} min={0} max={15} onChange={setWord} color={W_C} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={op} onChange={setOp} color="#fbbf24" options={[{ value: "read", label: t("read") }, { value: "write", label: t("write") }, { value: "exec", label: t("fetch instruction") }]} />
        <div dir="ltr" className="flex items-center gap-1 font-mono text-sm">
          <span className="rounded border px-1.5 py-0.5" style={{ color: SEG_C, borderColor: SEG_C + "66" }}>{seg.toString(2).padStart(2, "0")}</span>
          <span className="rounded border px-1.5 py-0.5" style={{ color: PG_C, borderColor: PG_C + "66" }}>{page.toString(2).padStart(3, "0")}</span>
          <span className="rounded border px-1.5 py-0.5" style={{ color: W_C, borderColor: W_C + "66" }}>{word.toString(2).padStart(4, "0")}</span>
          <span className="ms-2 text-dim">= 0x{hex(logical, 3)}</span>
        </div>
      </div>

      <div className="grid items-start grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div>
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-dim">{t("segment table")}</div>
          <table className="w-full border-separate border-spacing-y-0.5 text-center font-mono text-xs">
            <thead>
              <tr className="text-[10px] text-dim">
                <th>#</th><th>{t("base")}</th><th>{t("length")}</th><th>{t("rights")}</th>
              </tr>
            </thead>
            <tbody>
              {SEGS.map((x, i) => (
                <tr key={i} className={cn(i === seg ? "bg-cpu/15 text-ink" : "text-mute")}>
                  <td className="py-1" style={{ color: SEG_C }}>{i}</td>
                  <td className="font-mono">{x.base}</td>
                  <td className={cn(i === seg && over && "font-bold text-bad")}>{x.len}</td>
                  <td className={cn(i === seg && !allowed && "font-bold text-bad")}>{x.rights}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-center text-dim rtl:-scale-x-100">→</div>
        <div>
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-dim">{t("page table")}</div>
          <div className="grid grid-cols-5 gap-1">
            {PT.map((b, i) => {
              const own = i >= s.base && i < s.base + s.len;
              return (
                <div key={i} className={cn("rounded border px-1 py-1 text-center font-mono text-[11px]", i === ptIdx && !over ? "border-mem bg-mem/20 font-bold text-mem" : own ? "border-cpu/40 text-ink" : "border-line text-dim")}>
                  <div className="text-[9px] text-dim">{i}</div>
                  {hex(b, 2)}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-bg/50 px-3 py-2 text-sm text-mute">
        {over ? (
          tf("Page {p} is outside segment {s}, which has only {n} page(s): the hardware traps before touching memory.", { p: page, s: seg, n: s.len })
        ) : (
          <>
            <div dir="ltr" className="font-mono text-xs text-start">
              page-table index = base {s.base} + page {page} = {ptIdx} → block 0x{hex(block!, 2)} → physical = 0x{hex(block!, 2)}·16 + {word} = <b className="text-ink">0x{hex(phys!, 3)}</b>
            </div>
            <div className={cn("mt-1 text-xs", allowed ? "text-good" : "text-bad")}>
              {allowed ? tf("Rights {r} allow this access.", { r: s.rights }) : tf("Rights {r} do not allow this access: protection fault, the OS is called.", { r: s.rights })}
            </div>
          </>
        )}
      </div>
      <p className="text-xs leading-relaxed text-dim">
        {t("Segments are the program's logical pieces (code, data, stack) and may grow or shrink; each carries its own length and access rights. Pages split every segment into fixed-size pieces, so physical memory has no holes to manage. The length check and the rights check run in parallel with the lookup.")}
      </p>
    </Panel>
  );
}
