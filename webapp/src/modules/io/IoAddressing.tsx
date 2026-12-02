import { useState } from "react";
import { Panel, Segmented, Tag, hex } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

type Scheme = "isolated" | "mapped";
interface Instr {
  asm: string;
  addr: number;
  write: boolean;
  io: boolean; // targets an interface register
}
// memory-mapped: interface registers live at FF00–FF03 inside the one address space
const INSTR: Record<Scheme, Instr[]> = {
  mapped: [
    { asm: "LDA 2C40", addr: 0x2c40, write: false, io: false },
    { asm: "STA 2C40", addr: 0x2c40, write: true, io: false },
    { asm: "LDA FF00", addr: 0xff00, write: false, io: true },
    { asm: "STA FF01", addr: 0xff01, write: true, io: true },
  ],
  isolated: [
    { asm: "LDA 2C40", addr: 0x2c40, write: false, io: false },
    { asm: "STA FF00", addr: 0xff00, write: true, io: false },
    { asm: "IN 00", addr: 0x00, write: false, io: true },
    { asm: "OUT 01", addr: 0x01, write: true, io: true },
  ],
};
const REGS = ["Port A (data in)", "Port B (data out)", "Control register", "Status register"];
const CMDS = [
  { name: "Data input", rs: 0, write: false, text: "The interface hands the CPU the byte it received from the device (for example the key just pressed)." },
  { name: "Data output", rs: 1, write: true, text: "The CPU leaves a byte in the output port; the interface passes it on to the device." },
  { name: "Control", rs: 2, write: true, text: "The CPU writes a command word: start the motor, choose a mode, rewind the tape. Nothing is transferred yet." },
  { name: "Status", rs: 3, write: false, text: "The CPU reads flags such as ready, busy or error before deciding what to do next." },
];

function Line({ name, on }: { name: string; on: boolean }) {
  return (
    <span className={cn("rounded border px-1.5 py-0.5 font-mono text-[11px] font-bold", on ? "border-io bg-io/20 text-io" : "border-line text-dim")}>
      {name}
    </span>
  );
}

export function IoAddressing() {
  const { t, ts } = useLang();
  const [scheme, setScheme] = useState<Scheme>("mapped");
  const [i, setI] = useState(2);
  const [cmd, setCmd] = useState(3);
  const ins = INSTR[scheme][i];
  const toIo = scheme === "mapped" ? ins.addr >= 0xff00 : ins.io;
  const line = scheme === "mapped" ? (ins.write ? "MEMW" : "MEMR") : ins.io ? (ins.write ? "IOW" : "IOR") : ins.write ? "MEMW" : "MEMR";
  const c = CMDS[cmd];

  return (
    <div className="space-y-5">
      <Panel
        title={t("Where do the device registers live?")}
        right={<Segmented value={scheme} onChange={(v) => { setScheme(v); setI(2); }} color="#a3e635" options={[{ value: "mapped", label: t("memory-mapped") }, { value: "isolated", label: t("isolated I/O") }]} />}
        bodyClassName="space-y-4"
      >
        <div className="flex flex-wrap gap-1.5">
          {INSTR[scheme].map((x, k) => (
            <button key={x.asm} type="button" onClick={() => setI(k)} className={cn("rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold", k === i ? "border-io bg-io/15 text-io" : "border-line text-mute hover:text-ink")}>
              {x.asm}
            </button>
          ))}
        </div>
        <div dir="ltr" className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 text-[10px] uppercase tracking-widest text-dim" dir="auto">{t("memory space")} 0000–FFFF</div>
            <div className="flex h-9 overflow-hidden rounded-lg border border-line font-mono text-[10px]">
              <div className={cn("flex flex-1 items-center justify-center", !toIo ? "bg-mem/25 text-mem" : "bg-mem/5 text-dim")}>RAM</div>
              {scheme === "mapped" && <div className={cn("flex w-16 items-center justify-center border-s border-line", toIo ? "bg-io/30 font-bold text-io" : "bg-io/5 text-dim")}>FF00–FF03 I/O</div>}
            </div>
          </div>
          <div className={cn(scheme === "mapped" && "opacity-30")}>
            <div className="mb-1 text-[10px] uppercase tracking-widest text-dim" dir="auto">{t("I/O space")} 00–FF</div>
            <div className={cn("flex h-9 items-center justify-center rounded-lg border border-line font-mono text-[10px]", scheme === "isolated" && toIo ? "bg-io/30 font-bold text-io" : "text-dim")}>
              {scheme === "isolated" ? "00–03" : "—"}
            </div>
          </div>
        </div>
        <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
          <span className="me-1 font-mono text-xs text-mute">addr = {hex(ins.addr, scheme === "isolated" && ins.io ? 2 : 4)}</span>
          {["MEMR", "MEMW", "IOR", "IOW"].map((n) => (
            <Line key={n} name={n} on={n === line} />
          ))}
        </div>
        <p className="text-sm text-ink">
          {toIo ? t("An interface register answers.") : t("A memory word answers.")}{" "}
          <span className="text-mute">
            {scheme === "mapped"
              ? t("One address space and one set of read/write lines: ordinary load and store instructions reach the devices, and every addressing mode works on them. The price is a slice of the address space.")
              : t("Separate read/write lines tell memory and interfaces apart, so the same number can name a memory word and a port. Only the special IN and OUT instructions reach the ports.")}
          </span>
        </p>
      </Panel>

      <Panel title={t("Inside an I/O interface")} right={<Tag color="#a3e635">CS = 1</Tag>} bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {CMDS.map((x, k) => (
            <button key={x.name} type="button" onClick={() => setCmd(k)} className={cn("rounded-lg border px-2.5 py-1 text-xs font-semibold", k === cmd ? "border-io bg-io/15 text-io" : "border-line text-mute hover:text-ink")}>
              {t(x.name)}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
          <div dir="ltr" className="space-y-1.5 font-mono text-xs">
            <div className="flex items-center gap-1.5">
              <Line name={`RS1=${c.rs >> 1}`} on />
              <Line name={`RS0=${c.rs & 1}`} on />
              <Line name="RD" on={!c.write} />
              <Line name="WR" on={c.write} />
            </div>
            <div className="text-[10px] text-dim">{c.write ? "CPU → interface" : "interface → CPU"}</div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {REGS.map((r, k) => (
              <div key={r} className={cn("rounded-lg border px-2 py-1.5 text-xs", k === c.rs ? "border-io bg-io/15 font-semibold text-io" : "border-line text-dim")}>
                <span className="me-1 font-mono">{k.toString(2).padStart(2, "0")}</span>
                {t(r)}
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-mute">{ts(c.text)}</p>
        <p className="text-xs leading-relaxed text-dim">
          {t("Chip select (CS) picks the interface from the address; the two register-select lines pick one of its four registers. Data registers carry the bytes, the control register receives commands, and the status register reports flags.")}
        </p>
      </Panel>
    </div>
  );
}
