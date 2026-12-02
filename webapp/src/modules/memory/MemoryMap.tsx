import { useState } from "react";
import { Panel, Segmented, Slider, Tag, hex } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

const SEL_C = "#a78bfa"; // decoder inputs
const IN_C = "#38bdf8"; // address inside the chip
const ROM_C = "#fb923c";

export function MemoryMap() {
  const { t, tf } = useLang();
  const [chipWords, setChipWords] = useState(128);
  const [chips, setChips] = useState(4);
  const [addr, setAddr] = useState(0x0a5);
  const [op, setOp] = useState<"read" | "write">("read");

  const inBits = Math.log2(chipWords);
  const selBits = Math.log2(chips);
  const ramSize = chips * chipWords;
  const bits = Math.log2(ramSize) + 1; // top bit: 0 = RAM, 1 = ROM of the same size
  const romBits = bits - 1;
  const a = Math.min(addr, 2 * ramSize - 1);
  const isRom = a >> romBits === 1;
  const chip = isRom ? -1 : (a >> inBits) & (chips - 1);
  const inner = isRom ? a & (ramSize - 1) : a & (chipWords - 1);
  const digits = Math.ceil(bits / 4);
  const rows = [
    ...Array.from({ length: chips }, (_, c) => ({ name: `RAM ${c + 1}`, from: c * chipWords, to: (c + 1) * chipWords - 1, rom: false })),
    { name: "ROM", from: ramSize, to: 2 * ramSize - 1, rom: true },
  ];
  // address line numbers follow the book convention: A1 is the least significant line
  const fieldOf = (lineIdx: number, rom: boolean, c: number) => {
    if (lineIdx === bits - 1) return rom ? "1" : "0";
    if (rom) return "x";
    if (lineIdx >= inBits) return String((c >> (lineIdx - inBits)) & 1);
    return "x";
  };

  return (
    <Panel
      title={t("Memory address map")}
      right={
        <div className="flex flex-wrap gap-2">
          <Segmented value={chipWords} onChange={setChipWords} color="#fbbf24" options={[64, 128, 256].map((v) => ({ value: v, label: `${v}×8` }))} />
          <Segmented value={chips} onChange={setChips} color="#fbbf24" options={[2, 4].map((v) => ({ value: v, label: tf("{n} RAM chips", { n: v }) }))} />
        </div>
      }
      bodyClassName="space-y-4"
    >
      <div dir="ltr" className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-y-0.5 text-center font-mono text-xs">
          <thead>
            <tr className="text-[10px] uppercase tracking-widest text-dim">
              <th className="text-start">chip</th>
              <th>hex range</th>
              {Array.from({ length: bits }, (_, i) => bits - 1 - i).map((l) => (
                <th key={l} style={{ color: l === bits - 1 ? ROM_C : l >= inBits ? SEL_C : IN_C }}>{l + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => {
              const sel = r.rom ? isRom : !isRom && chip === ri;
              return (
                <tr key={r.name} className={cn(sel ? "text-ink" : "text-mute")}>
                  <td className={cn("rounded-s px-2 py-1 text-start font-bold", sel && "bg-mem/15 text-mem")}>{r.name}</td>
                  <td className={cn("px-2", sel && "bg-mem/15")}>{hex(r.from, digits)}–{hex(r.to, digits)}</td>
                  {Array.from({ length: bits }, (_, i) => bits - 1 - i).map((l, k) => (
                    <td key={l} className={cn(sel && "bg-mem/15", k === bits - 1 && "rounded-e")}>{fieldOf(l, r.rom, ri)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <Slider label={t("CPU address")} value={a} min={0} max={2 * ramSize - 1} onChange={setAddr} format={(v) => `0x${hex(v, digits)} = ${v}`} color="#fbbf24" />
        <Segmented value={op} onChange={setOp} color="#fbbf24" options={[{ value: "read", label: "RD" }, { value: "write", label: "WR" }]} />
      </div>

      <div dir="ltr" className="flex flex-wrap items-center gap-1 font-mono text-sm">
        {Array.from({ length: bits }, (_, i) => bits - 1 - i).map((l) => {
          const c = l === bits - 1 ? ROM_C : isRom ? IN_C : l >= inBits ? SEL_C : IN_C;
          return (
            <span key={l} className="rounded border px-1.5 py-0.5 font-bold" style={{ color: c, borderColor: c + "66", background: c + "18" }}>
              {(a >> l) & 1}
            </span>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-bg/50 px-3 py-2 text-xs text-mute">
          <div className="font-semibold" style={{ color: ROM_C }}>{tf("line {n}", { n: bits })}</div>
          {isRom ? t("= 1: enables the ROM, disables the RAM decoder") : t("= 0: enables the RAM decoder, disables the ROM")}
        </div>
        <div className="rounded-xl border border-line bg-bg/50 px-3 py-2 text-xs text-mute">
          <div className="font-semibold" style={{ color: SEL_C }}>{tf("{n}-to-{m} decoder", { n: selBits, m: chips })}</div>
          {isRom ? t("not used (ROM selected)") : tf("output {c} selects RAM {d} (CS)", { c: chip, d: chip + 1 })}
        </div>
        <div className="rounded-xl border border-line bg-bg/50 px-3 py-2 text-xs text-mute">
          <div className="font-semibold" style={{ color: IN_C }}>{t("inside the chip")}</div>
          {tf("word {w} of {n}", { w: inner, n: isRom ? ramSize : chipWords })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
        <Tag color={isRom ? ROM_C : "#fbbf24"}>{isRom ? "ROM" : `RAM ${chip + 1}`}</Tag>
        {isRom && op === "write" ? t("A ROM has no write input: the write is ignored. The ROM half usually holds the boot program.") : t("Exactly one chip sees chip-select = 1; all others keep their data outputs in high impedance, so they can share one data bus.")}
      </div>
    </Panel>
  );
}
