/// <reference types="vite/client" />
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize } from "lucide-react";
import { useLang } from "../lib/i18n";
import { cn } from "../utils/cn";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/vazirmatn/800.css";
import "@fontsource/vazirmatn/900.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";

// Slide files copied from the "زبان Assembly — کامپیوتر پایه‌ی Mano" Claude Slides deck (project/slides/*.html).
const RAW = import.meta.glob("./assembly/*.html", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const ORDER = [
  "cover", "roadmap",
  "ch1", "levels", "format", "registers", "mri", "regio",
  "ch2", "line", "pseudo", "program",
  "ch3", "forward", "pass1", "pass2",
  "ch4", "loop", "multiply", "logic", "subroutine", "io",
  "summary", "end",
];
const SLIDES = ORDER.map((id) => RAW[`./assembly/${id}.html`]);
// click steps = highest N in data-build-in="fade|rise N"
const STEPS = SLIDES.map((h) => Math.max(0, ...[...h.matchAll(/data-build-in="\w+ (\d+)"/g)].map((m) => +m[1])));

const SVG = "http://www.w3.org/2000/svg";

// The Slides format's <x-connector x1 y1 x2 y2 [route="elbow"] [head="none"]> drawn as SVG in slide coordinates.
function drawConnectors(root: HTMLElement) {
  const section = root.querySelector("section");
  const cons = [...root.querySelectorAll<HTMLElement>("x-connector")];
  if (!section || !cons.length) return;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 1920 1080");
  svg.setAttribute("style", "position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;overflow:visible");
  for (const c of cons) {
    const [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map((k) => +(c.getAttribute(k) ?? 0));
    const color = c.style.color || "currentColor";
    const w = parseFloat(c.style.borderWidth) || 2;
    const xm = (x1 + x2) / 2;
    const elbow = c.getAttribute("route") === "elbow";
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", elbow ? `M${x1} ${y1}H${xm}V${y2}H${x2}` : `M${x1} ${y1}L${x2} ${y2}`);
    path.setAttribute("style", `fill:none;stroke:${color};stroke-width:${w}px`);
    svg.appendChild(path);
    if (c.getAttribute("head") !== "none") {
      const [fx, fy] = elbow ? [xm, y2] : [x1, y1]; // direction of the last segment
      const len = Math.hypot(x2 - fx, y2 - fy) || 1;
      const [ux, uy] = [(x2 - fx) / len, (y2 - fy) / len];
      const s = 6 + w * 3;
      const head = document.createElementNS(SVG, "polygon");
      head.setAttribute("points", `${x2},${y2} ${x2 - ux * s - uy * s * 0.6},${y2 - uy * s + ux * s * 0.6} ${x2 - ux * s + uy * s * 0.6},${y2 - uy * s - ux * s * 0.6}`);
      head.setAttribute("style", `fill:${color}`);
      svg.appendChild(head);
    }
    c.remove();
  }
  section.appendChild(svg);
}

/** One 1920×1080 slide, scaled to its container's width. */
function SlideFrame({ html, step }: { html: string; step: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    inner.current!.innerHTML = html;
    drawConnectors(inner.current!);
  }, [html]);

  useLayoutEffect(() => {
    inner.current!.querySelectorAll<HTMLElement>("[data-build-in]").forEach((el) => {
      const [kind, n] = el.dataset.buildIn!.split(" ");
      const hidden = +n > step;
      el.style.transition = "opacity .45s ease, transform .45s ease";
      el.style.opacity = hidden ? "0" : "";
      el.style.transform = hidden && kind === "rise" ? "translateY(40px)" : "";
    });
  }, [html, step]);

  return (
    <div ref={wrap} dir="ltr" className="deck-frame relative aspect-video w-full overflow-hidden">
      <div ref={inner} className="deck-slide absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }} />
    </div>
  );
}

const DOT = 6;
const GAP = 6;

/** Worm dots (microinteractions.dev): the leading edge jumps to the new slide first, the tail follows. */
function WormDots({ count, index, onPick, color, label }: { count: number; index: number; onPick: (n: number) => void; color: string; label: (n: number) => string }) {
  const [[lo, hi], setSpan] = useState<[number, number]>([index, index]);
  useEffect(() => {
    setSpan(([a, b]) => [Math.min(a, b, index), Math.max(a, b, index)]); // stretch to cover old → new
    const id = setTimeout(() => setSpan([index, index]), 160); // then the tail catches up
    return () => clearTimeout(id);
  }, [index]);
  const step = DOT + GAP;
  return (
    <div dir="ltr" className="relative mx-auto flex w-max items-center" style={{ gap: GAP, height: 14 }}>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full transition-[left,width] duration-200 ease-out-quint"
        style={{ left: lo * step, width: (hi - lo) * step + DOT, height: DOT, background: color }}
      />
      {Array.from({ length: count }, (_, n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPick(n)}
          aria-label={label(n)}
          aria-current={n === index ? "step" : undefined}
          className="relative rounded-full bg-white/20 transition-colors hover:bg-white/45"
          style={{ width: DOT, height: DOT }}
        />
      ))}
    </div>
  );
}

export default function AssemblyDeck({ accent }: { accent: string }) {
  const { ts } = useLang();
  const [[i, step], setPos] = useState<[number, number]>([0, 0]);
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const next = () => setPos(([n, s]) => (s < STEPS[n] ? [n, s + 1] : n < SLIDES.length - 1 ? [n + 1, 0] : [n, s]));
  const prev = () => setPos(([n, s]) => (n > 0 ? [n - 1, STEPS[n - 1]] : [0, s]));
  const goto = (n: number) => setPos([n, 0]);
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.());

  useEffect(() => {
    // scroll only the thumbnail strip: scrollIntoView would also scroll the page down to the deck on mount
    const s = strip.current, el = s?.children[i];
    if (!s || !el) return;
    const d = el.getBoundingClientRect(), b = s.getBoundingClientRect();
    const dx = d.left < b.left ? d.left - b.left : d.right > b.right ? d.right - b.right : 0;
    if (dx) s.scrollBy({ left: dx, behavior: "smooth" });
  }, [i]);

  return (
    <div>
      <div
        ref={box}
        tabIndex={0}
        aria-label={ts("Assembly presentation")}
        onKeyDown={(e) => {
          const k = e.key;
          const act = k === "ArrowRight" || k === " " || k === "PageDown" ? next
            : k === "ArrowLeft" || k === "PageUp" ? prev
            : k === "Home" ? () => goto(0)
            : k === "End" ? () => goto(SLIDES.length - 1)
            : k.toLowerCase() === "f" ? full : null;
          if (act) { e.preventDefault(); e.stopPropagation(); act(); } // keep keys away from the workbench's shortcuts
        }}
        className="deck-box group relative overflow-hidden rounded-xl border border-line bg-black outline-none focus-visible:ring-2 focus-visible:ring-sim/60"
      >
        <div key={i} className="deck-fade w-full cursor-pointer" onClick={next}>
          <SlideFrame html={SLIDES[i]} step={step} />
        </div>
        <button onClick={prev} disabled={i === 0} aria-label={ts("Previous slide")} className="absolute inset-y-0 left-0 flex w-14 items-center justify-center text-white/70 opacity-0 transition-opacity hover:bg-white/5 group-hover:opacity-100 disabled:hidden"><ChevronLeft /></button>
        <button onClick={next} aria-label={ts("Next slide")} className="absolute inset-y-0 right-0 flex w-14 items-center justify-center text-white/70 opacity-0 transition-opacity hover:bg-white/5 group-hover:opacity-100"><ChevronRight /></button>
        <button onClick={full} aria-label={ts("Fullscreen")} className="absolute right-2 top-2 rounded-md bg-black/50 p-1.5 text-white/70 opacity-0 transition-opacity hover:text-white group-hover:opacity-100"><Maximize size={16} /></button>
        <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[11px] text-white/40">
          {i + 1} / {SLIDES.length}{STEPS[i] > 0 && ` · ${step}/${STEPS[i]}`}
        </span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <WormDots count={SLIDES.length} index={i} onPick={goto} color={accent} label={(n) => `${ts("Slide")} ${n + 1}`} />
      </div>
      <div ref={strip} dir="ltr" className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {SLIDES.map((html, n) => (
          <button
            key={ORDER[n]}
            onClick={() => goto(n)}
            aria-label={`${ts("Slide")} ${n + 1}`}
            className={cn("w-28 shrink-0 overflow-hidden rounded-md border-2 transition-opacity", n === i ? "" : "border-transparent opacity-50 hover:opacity-100")}
            style={n === i ? { borderColor: accent } : undefined}
          >
            <SlideFrame html={html} step={99} />
          </button>
        ))}
      </div>
    </div>
  );
}
