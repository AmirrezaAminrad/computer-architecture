import { useEffect, useState } from "react";
import { Button } from "../../components/ui";
import { useLang } from "../../lib/i18n";

/** Step position 0…max that resets whenever `resetKey` changes, with optional autoplay. */
export function useStepper(max: number, resetKey: unknown, ms = 800) {
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPos(0);
    setPlaying(false);
  }, [resetKey]);
  useEffect(() => {
    if (!playing) return;
    if (pos >= max) return setPlaying(false);
    const id = setTimeout(() => setPos((p) => p + 1), ms);
    return () => clearTimeout(id);
  }, [playing, pos, max, ms]);
  return { pos: Math.min(pos, max), setPos, playing, setPlaying, max };
}

export function StepControls({ s, color = "#22d3ee" }: { s: ReturnType<typeof useStepper>; color?: string }) {
  const { t } = useLang();
  const done = s.pos >= s.max;
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="primary" color={color} onClick={() => s.setPos(Math.min(s.max, s.pos + 1))} disabled={done}>
        {t("Step ▸")}
      </Button>
      <Button onClick={() => s.setPos(Math.max(0, s.pos - 1))} disabled={s.pos === 0}>
        {t("◂ Back")}
      </Button>
      <Button onClick={() => s.setPlaying(!s.playing)} active={s.playing} disabled={done && !s.playing}>
        {s.playing ? t("‖ Pause") : done ? t("Done") : t("▶ Play")}
      </Button>
      <Button onClick={() => { s.setPos(0); s.setPlaying(false); }}>{t("↺ Reset")}</Button>
    </div>
  );
}

/** Clickable bit cells, MSB first. */
export function BitRow({ value, n, onChange, color = "#22d3ee", label }: { value: number; n: number; onChange?: (v: number) => void; color?: string; label?: (i: number) => string }) {
  return (
    <div dir="ltr" className="flex flex-wrap gap-1">
      {Array.from({ length: n }, (_, k) => {
        const i = n - 1 - k;
        const b = Math.floor(value / 2 ** i) % 2;
        return (
          <button
            key={i}
            type="button"
            disabled={!onChange}
            onClick={() => onChange?.(b ? value - 2 ** i : value + 2 ** i)}
            aria-label={`bit ${i}`}
            className="flex h-9 w-8 flex-col items-center justify-center rounded-md border font-mono text-sm font-bold transition-all duration-150 active:scale-90 disabled:cursor-default"
            style={{ borderColor: b ? color : "#223052", background: b ? color + "26" : "#111a33", color: b ? color : "#62709b" }}
          >
            {b}
            {label && <span className="text-[8px] font-semibold leading-none opacity-70">{label(i)}</span>}
          </button>
        );
      })}
    </div>
  );
}
