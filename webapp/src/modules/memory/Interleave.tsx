import { useState } from "react";
import { Panel, Segmented, Slider, Stat } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { bankOf, schedule, wordInBank } from "../../lib/meminterleave";
import { cn } from "../../utils/cn";

const ADDR_BITS = 6; // 64 words
const BANK_C = ["#fbbf24", "#22d3ee", "#a78bfa", "#34d399", "#fb923c", "#f472b6", "#38bdf8", "#a3e635"];

export function Interleave() {
  const { t, tf } = useLang();
  const [banks, setBanks] = useState(4);
  const [mode, setMode] = useState<"low" | "high" | "custom">("low");
  const [custom, setCustom] = useState(2);
  const [start, setStart] = useState(0);
  const [stride, setStride] = useState(1);
  const [count, setCount] = useState(8);
  const [busy, setBusy] = useState(4);
  const k = Math.log2(banks);
  const maxShift = ADDR_BITS - k;
  const shift = mode === "low" ? 0 : mode === "high" ? maxShift : Math.min(custom, maxShift);
  const addrs = Array.from({ length: count }, (_, i) => (start + i * stride) % 64);
  const sch = schedule(addrs, banks, shift, busy);
  const serial = count * busy;
  const touched = new Set(addrs);

  return (
    <div className="space-y-5">
      <Panel title={t("Banks and address bits")} bodyClassName="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Banks")}</div>
            <Segmented value={banks} onChange={setBanks} color="#fbbf24" options={[2, 4, 8].map((v) => ({ value: v, label: String(v) }))} />
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-dim">{t("Bank select bits")}</div>
            <Segmented
              value={mode}
              onChange={setMode}
              color="#fbbf24"
              options={[
                { value: "low", label: t("low-order") },
                { value: "high", label: t("high-order") },
                { value: "custom", label: t("pick bits") },
              ]}
            />
          </div>
          {mode === "custom" && (
            <div className="w-44">
              <Slider label={t("lowest select bit")} value={Math.min(custom, maxShift)} min={0} max={maxShift} onChange={setCustom} format={(v) => `A${v}`} color="#fbbf24" />
            </div>
          )}
        </div>
        {/* address split */}
        <div className="flex flex-wrap items-center gap-1 font-mono text-xs" dir="ltr">
          {Array.from({ length: ADDR_BITS }, (_, i) => ADDR_BITS - 1 - i).map((b) => {
            const sel = b >= shift && b < shift + k;
            return (
              <span key={b} className={cn("rounded border px-1.5 py-1", sel ? "border-mem/70 bg-mem/15 font-bold text-mem" : "border-line text-dim")}>
                A{b}
              </span>
            );
          })}
        </div>
        <p className="-mt-2 text-xs text-dim">{t("highlighted bits pick the bank, the rest pick the word inside it")}</p>
        {/* memory grid */}
        <div dir="ltr" className="grid grid-cols-8 gap-1 sm:grid-cols-16">
          {Array.from({ length: 64 }, (_, a) => {
            const b = bankOf(a, banks, shift);
            return (
              <div
                key={a}
                title={`addr ${a} → bank ${b}, word ${wordInBank(a, banks, shift)}`}
                className={cn("rounded border py-1 text-center font-mono text-[10px]", touched.has(a) ? "font-bold text-bg" : "text-mute")}
                style={touched.has(a) ? { background: BANK_C[b], borderColor: BANK_C[b] } : { borderColor: BANK_C[b] + "55", background: BANK_C[b] + "12" }}
              >
                {a}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title={t("Access stream")} bodyClassName="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          <Slider label={t("start address")} value={start} min={0} max={63} onChange={setStart} color="#fbbf24" />
          <Slider label={t("stride")} value={stride} min={1} max={16} onChange={setStride} color="#fbbf24" />
          <Slider label={t("accesses")} value={count} min={4} max={16} onChange={setCount} color="#fbbf24" />
          <Slider label={t("bank busy time")} value={busy} min={1} max={8} onChange={setBusy} format={(v) => `${v} cyc`} color="#fbbf24" />
        </div>
        <div dir="ltr" className="overflow-x-auto">
          <div className="min-w-[520px] space-y-1">
            {Array.from({ length: banks }, (_, b) => (
              <div key={b} className="flex items-center gap-2">
                <span className="w-14 shrink-0 font-mono text-[11px]" style={{ color: BANK_C[b] }}>
                  bank {b}
                </span>
                <div className="relative h-6 flex-1 rounded bg-bg/60">
                  {sch.issues.map((is, i) =>
                    is.bank === b ? (
                      <div
                        key={i}
                        className={cn("absolute top-0.5 flex h-5 items-center justify-center rounded font-mono text-[10px] font-bold text-bg", is.waited && "ring-2 ring-bad")}
                        style={{ left: `${(is.start / sch.total) * 100}%`, width: `${(busy / sch.total) * 100}%`, background: BANK_C[b] }}
                        title={`addr ${is.addr}: start ${is.start}${is.waited ? `, waited ${is.waited}` : ""}`}
                      >
                        {is.addr}
                      </div>
                    ) : null,
                  )}
                </div>
              </div>
            ))}
            <div className="flex justify-between ps-16 font-mono text-[10px] text-dim">
              <span>0</span>
              <span>{sch.total} cyc</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Stat label={t("total time")} value={`${sch.total}`} sub={t("cycles until the last word is back")} color="#fbbf24" />
          <Stat label={t("bank conflicts")} value={sch.conflicts} sub={t("accesses that had to wait")} color={sch.conflicts ? "#fb7185" : "#34d399"} />
          <Stat label={t("vs one bank")} value={`${(serial / sch.total).toFixed(2)}×`} sub={tf("one bank needs {n} cycles", { n: serial })} />
        </div>
        <p className="text-xs leading-relaxed text-dim">
          {t("Low-order interleaving sends consecutive words to different banks, so a sequential stream overlaps perfectly. A stride that is a multiple of the bank count hits one bank every time. High-order keeps each bank a contiguous block: no overlap for one stream, but a broken bank only loses one region. Picking middle bits fits a known stride, such as walking a column of a row-major matrix.")}
        </p>
      </Panel>
    </div>
  );
}
