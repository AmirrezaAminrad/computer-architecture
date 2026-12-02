import { useState } from "react";
import { Button, Panel, Tag } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

const N = 8; // bits per word
const INIT = [0b10110010, 0b01110001, 0b10111011, 0b10010010, 0b00001111, 0b10110110];
const bit = (v: number, j: number) => (v >> (N - 1 - j)) & 1; // j = 0 is the leftmost (MSB)
const flip = (v: number, j: number) => v ^ (1 << (N - 1 - j));

function BitRow({ v, onFlip, color, dim }: { v: number; onFlip?: (j: number) => void; color: string; dim?: (j: number) => boolean }) {
  return (
    <div dir="ltr" className="flex gap-1">
      {Array.from({ length: N }, (_, j) => (
        <button
          key={j}
          type="button"
          onClick={onFlip && (() => onFlip(j))}
          className={cn("h-7 w-7 rounded border font-mono text-sm font-bold transition-colors", onFlip ? "hover:brightness-125" : "cursor-default", dim?.(j) && "opacity-30")}
          style={{ color, borderColor: color + "66", background: bit(v, j) ? color + "26" : "transparent" }}
        >
          {bit(v, j)}
        </button>
      ))}
    </div>
  );
}

export function Cam() {
  const { t, ts, tf } = useLang();
  const [words, setWords] = useState(INIT);
  const [valid, setValid] = useState(INIT.map(() => true));
  const [A, setA] = useState(0b10110000);
  const [K, setK] = useState(0b11110000);
  const [out, setOut] = useState<string | null>(null);

  const match = words.map((w, i) => valid[i] && ((w ^ A) & K) === 0);
  const hits = match.filter(Boolean).length;
  const free = valid.indexOf(false);

  const read = () =>
    setOut(hits ? tf("Read out {n} matching word(s): {list}", { n: hits, list: words.filter((_, i) => match[i]).map((w) => w.toString(2).padStart(N, "0")).join(", ") }) : ts("No word matches, nothing is read."));
  const write = () => {
    if (free < 0) return setOut(ts("Every word is valid: delete one first (its tag bit goes to 0)."));
    setWords(words.map((w, i) => (i === free ? A : w)));
    setValid(valid.map((v, i) => v || i === free));
    setOut(tf("A was written into word {i}, the first one whose tag bit was 0. No address was needed.", { i: free }));
  };
  const del = () => {
    setValid(valid.map((v, i) => v && !match[i]));
    setOut(tf("Cleared the tag bit of {n} matching word(s).", { n: hits }));
  };

  return (
    <Panel title={t("Content-addressable memory")} right={<Tag color={hits ? "#34d399" : "#fb7185"}>{tf("{n} match", { n: hits })}</Tag>}>
      <div className="grid items-start grid-cols-1 gap-5 lg:grid-cols-[auto_1fr]">
        <div className="min-w-0 space-y-3 overflow-x-auto">
          <div className="grid grid-cols-[4.5rem_auto] items-center gap-x-3 gap-y-2">
            <span className="text-xs font-semibold text-cpu">{t("Argument A")}</span>
            <BitRow v={A} onFlip={(j) => setA(flip(A, j))} color="#a78bfa" />
            <span className="text-xs font-semibold text-logic">{t("Key K")}</span>
            <BitRow v={K} onFlip={(j) => setK(flip(K, j))} color="#22d3ee" />
          </div>
          <div className="border-t border-line pt-3">
            <div dir="ltr" className="mb-1 grid grid-cols-[2rem_auto_2.5rem_2.5rem] gap-x-2 text-[10px] uppercase tracking-widest text-dim">
              <span>#</span>
              <span>{t("word")}</span>
              <span>{t("tag")}</span>
              <span>M</span>
            </div>
            {words.map((w, i) => (
              <div key={i} dir="ltr" className="mb-1 grid grid-cols-[2rem_auto_2.5rem_2.5rem] items-center gap-x-2">
                <span className="font-mono text-xs text-dim">{i}</span>
                <div className="flex gap-1">
                  {Array.from({ length: N }, (_, j) => {
                    const masked = !bit(K, j);
                    const eq = bit(w, j) === bit(A, j);
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setWords(words.map((x, k) => (k === i ? flip(x, j) : x)))}
                        className={cn(
                          "h-7 w-7 rounded border font-mono text-sm transition-colors",
                          !valid[i] ? "border-line text-dim/50" : masked ? "border-line text-dim" : eq ? "border-good/60 bg-good/10 text-good" : "border-bad/60 bg-bad/10 text-bad",
                        )}
                      >
                        {bit(w, j)}
                      </button>
                    );
                  })}
                </div>
                <button type="button" onClick={() => setValid(valid.map((v, k) => (k === i ? !v : v)))} className={cn("h-7 rounded border font-mono text-sm", valid[i] ? "border-good/50 text-good" : "border-line text-dim")}>
                  {valid[i] ? 1 : 0}
                </button>
                <span className={cn("flex h-7 items-center justify-center rounded border font-mono text-sm font-bold", match[i] ? "border-good bg-good/20 text-good" : "border-line text-dim")}>{match[i] ? 1 : 0}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-mute">
          <p>
            {t("Every word compares itself with the argument register at the same time. Only bit positions where the key register holds 1 take part; the others are masked out. A word whose unmasked bits all agree sets its bit in the match register M.")}
          </p>
          <div dir="ltr" className="rounded-lg border border-line bg-bg/60 px-3 py-2 text-start font-mono text-xs text-mute">
            <div>xⱼ = Aⱼ·Fᵢⱼ + Aⱼ′·Fᵢⱼ′ (bit j agrees)</div>
            <div>Mᵢ = tagᵢ · Π (xⱼ + Kⱼ′)</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" color="#fbbf24" onClick={read}>{t("Read matches")}</Button>
            <Button onClick={write}>{t("Write A")}</Button>
            <Button onClick={del} disabled={!hits}>{t("Delete matches")}</Button>
          </div>
          {out && <p dir="auto" className="rounded-lg border border-mem/30 bg-mem/[0.06] px-3 py-2 text-xs text-ink">{out}</p>}
          <p className="text-xs text-dim">
            {t("Click any bit to change it. Green = compared and equal, red = compared and different, grey = masked. Searching costs one cycle no matter how many words there are, but every cell needs its own comparator, which is why CAMs stay small: TLBs and fully associative caches.")}
          </p>
        </div>
      </div>
    </Panel>
  );
}
