import { useState } from "react";
import { Button, Panel, Segmented, Switch, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";
import { Wave, type Sig } from "./Wave";

type Who = "src" | "dst";
interface Scheme {
  id: string;
  label: string;
  lines: { name: string; from: Who; color: string }[]; // control lines besides the data bus
  steps: { by: Who; set: Record<string, number | string | null>; text: string }[];
  note: string;
}
const BUS = "data";
const D = "0x5A";
const SCHEMES: Scheme[] = [
  {
    id: "strobe-src",
    label: "Strobe · source-initiated",
    lines: [{ name: "strobe", from: "src", color: "#fbbf24" }],
    steps: [
      { by: "src", set: { [BUS]: D }, text: "Source puts the data on the bus." },
      { by: "src", set: { strobe: 1 }, text: "After a short settling delay the source raises the strobe." },
      { by: "src", set: { strobe: 0 }, text: "The destination copies the data when the strobe falls; the source drops the strobe." },
      { by: "src", set: { [BUS]: null }, text: "Source removes the data. It never learns whether anyone took it." },
    ],
    note: "One control line, but no reply: the source cannot tell if the destination was there, ready or fast enough. Typical of a CPU writing to memory (the strobe is the write signal).",
  },
  {
    id: "strobe-dst",
    label: "Strobe · destination-initiated",
    lines: [{ name: "strobe", from: "dst", color: "#fbbf24" }],
    steps: [
      { by: "dst", set: { strobe: 1 }, text: "Destination raises the strobe to ask for data." },
      { by: "src", set: { [BUS]: D }, text: "Source answers by putting the data on the bus." },
      { by: "dst", set: { strobe: 0 }, text: "Destination copies the data and drops the strobe." },
      { by: "src", set: { [BUS]: null }, text: "Source removes the data, guessing that it was taken in time." },
    ],
    note: "Now the destination cannot tell whether the source ever put valid data on the bus. Typical of a CPU reading memory (the strobe is the read signal).",
  },
  {
    id: "hs-src",
    label: "Handshake · source-initiated",
    lines: [
      { name: "valid", from: "src", color: "#34d399" },
      { name: "accepted", from: "dst", color: "#a78bfa" },
    ],
    steps: [
      { by: "src", set: { [BUS]: D }, text: "Source puts the data on the bus." },
      { by: "src", set: { valid: 1 }, text: "Source raises data valid." },
      { by: "dst", set: { accepted: 1 }, text: "Destination takes the data and raises data accepted." },
      { by: "src", set: { valid: 0, [BUS]: null }, text: "Source sees the reply, drops data valid and removes the data." },
      { by: "dst", set: { accepted: 0 }, text: "Destination drops data accepted: ready for the next word." },
    ],
    note: "Every edge is answered by the other side, so both units know where the transfer stands. If a reply never comes, a timeout detects the failure.",
  },
  {
    id: "hs-dst",
    label: "Handshake · destination-initiated",
    lines: [
      { name: "ready", from: "dst", color: "#a78bfa" },
      { name: "valid", from: "src", color: "#34d399" },
    ],
    steps: [
      { by: "dst", set: { ready: 1 }, text: "Destination raises ready for data." },
      { by: "src", set: { [BUS]: D, valid: 1 }, text: "Source puts the data on the bus and raises data valid." },
      { by: "dst", set: { ready: 0 }, text: "Destination takes the data and drops ready for data." },
      { by: "src", set: { valid: 0, [BUS]: null }, text: "Source drops data valid and removes the data." },
    ],
    note: "The same four-edge dance, started by the receiver. Ready for data is simply data accepted turned upside down.",
  },
];
const SLOT = 3; // slots per step, so each edge is visible

export function AsyncTransfer() {
  const { t, ts, tf } = useLang();
  const [id, setId] = useState(SCHEMES[2].id);
  const [k, setK] = useState(0);
  const [dead, setDead] = useState(false);
  const sc = SCHEMES.find((s) => s.id === id)!;
  const n = sc.steps.length;
  const stuck = dead ? sc.steps.findIndex((s) => s.by === "dst") : -1; // a dead destination never acts
  const limit = stuck >= 0 ? stuck : n;
  const shownSteps = Math.min(k, limit);

  const names = [BUS, ...sc.lines.map((l) => l.name)];
  const cur: Record<string, number | string | null> = { [BUS]: null };
  sc.lines.forEach((l) => (cur[l.name] = 0));
  const series: Record<string, (number | string | null)[]> = Object.fromEntries(names.map((x) => [x, [] as (number | string | null)[]]));
  for (let s = 0; s <= n; s++) {
    if (s > 0) Object.assign(cur, sc.steps[s - 1].set);
    for (let j = 0; j < SLOT; j++) names.forEach((x) => series[x].push(cur[x]));
  }
  const sigs: Sig[] = [
    { name: ts("data bus"), color: "#38bdf8", bus: true, v: series[BUS] },
    ...sc.lines.map((l) => ({ name: ts(l.name), color: l.color, v: series[l.name] })),
  ];
  const active = shownSteps > 0 ? sc.steps[shownSteps - 1] : null;
  const timedOut = stuck >= 0 && k > stuck;

  return (
    <Panel title={t("Asynchronous data transfer")} right={<Tag color="#a3e635">{tf("step {k} / {n}", { k: shownSteps, n })}</Tag>} bodyClassName="space-y-4">
      <Segmented value={id} onChange={(v) => { setId(v); setK(0); }} color="#a3e635" options={SCHEMES.map((s) => ({ value: s.id, label: t(s.label) }))} />
      <div className="grid items-start grid-cols-1 gap-4 lg:grid-cols-[auto_1fr]">
        {/* units */}
        <div dir="ltr" className="flex items-center gap-2">
          {(["src", "arrows", "dst"] as const).map((w) =>
            w === "arrows" ? (
              <div key={w} className="flex flex-col gap-1.5 font-mono text-[10px]">
                <span className="text-sky-400">{"══ data ══▶"}</span>
                {sc.lines.map((l) => (
                  <span key={l.name} style={{ color: l.color }}>
                    {l.from === "src" ? `─ ${l.name} ─▶` : `◀─ ${l.name} ─`}
                  </span>
                ))}
              </div>
            ) : (
              <div key={w} className={cn("w-24 rounded-xl border px-2 py-4 text-center text-xs font-semibold transition-colors", active?.by === w ? "border-io bg-io/15 text-io" : "border-line text-mute", w === "dst" && dead && "border-bad/50 text-bad line-through")}>
                {w === "src" ? t("Source unit") : t("Destination unit")}
              </div>
            ),
          )}
        </div>
        <Wave sigs={sigs} upto={(shownSteps + 1) * SLOT} slotW={18} nameW={84} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" color="#a3e635" onClick={() => setK(Math.min(n, k + 1))} disabled={k >= n || timedOut}>{t("Step ▸")}</Button>
        <Button onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}>{t("◂ Back")}</Button>
        <Button variant="ghost" onClick={() => setK(0)}>{t("↺ Reset")}</Button>
        <div className="ms-auto">
          <Switch on={dead} onChange={(v) => { setDead(v); setK(0); }} color="#fb7185" label={t("Destination is switched off")} />
        </div>
      </div>
      <p className="min-h-[2.5rem] rounded-lg border border-line bg-bg/50 px-3 py-2 text-sm text-ink">
        {timedOut
          ? t("The source waits for a reply that never comes. After a time-out it reports an error instead of hanging forever.")
          : active
            ? t(active.text)
            : t("Press Step to start the transfer.")}
        {dead && stuck < 0 && k >= n && <span className="ms-1 text-bad">{t("The transfer “finished”, yet the data went nowhere and nobody noticed.")}</span>}
      </p>
      <p className="text-xs leading-relaxed text-dim">{t(sc.note)}</p>
    </Panel>
  );
}
