import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { MODULES, getModule, type ModuleId } from "./lib/theme";
import { useLang, type Lang } from "./lib/i18n";
import { cn } from "./utils/cn";
import { ArrowCue, Segmented } from "./components/ui";
import CpuModule from "./modules/Cpu";
import Digital from "./modules/Digital";
import Logic from "./modules/Logic";
import Memory from "./modules/Memory";
import Overview from "./modules/Overview";
import PipelineModule from "./modules/Pipeline";
import Videos from "./modules/Videos";
import Sim from "./modules/Sim";
import Io from "./modules/Io";

const IDS = MODULES.map((m) => m.id);

function readHash(): ModuleId {
  const h = window.location.hash.replace(/^#\/?/, "") as ModuleId;
  return IDS.includes(h) ? h : "overview";
}

function LangToggle() {
  const { lang, setLang, ts } = useLang();
  return (
    <Segmented<Lang>
      value={lang}
      onChange={setLang}
      ariaLabel={ts("Language")}
      className="shrink-0 flex-nowrap"
      options={[
        { value: "en", label: "EN" },
        { value: "fa", label: "فا" },
      ]}
    />
  );
}

const PINS = [11, 19];

function Logo() {
  const { t } = useLang();
  const g = useId(); // two logos render at once (sidebar + top bar): each needs its own gradient id
  return (
    <span className="flex items-center gap-2.5 text-start">
      <svg className="shrink-0" width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <g stroke="#3a4b80" strokeWidth="1.6" strokeLinecap="round">
          {PINS.map((p) => (
            <path key={p} d={`M${p} 1.8V5.5M${p} 24.5v3.7M1.8 ${p}H5.5M24.5 ${p}h3.7`} />
          ))}
        </g>
        <rect x="5.5" y="5.5" width="19" height="19" rx="5" fill="#0d1427" stroke={`url(#${g})`} strokeWidth="1.6" />
        <path d="M10.5 19.5V15h9v-4.5" fill="none" stroke="#e8ecfb" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path className="logo-signal" pathLength="100" d="M10.5 19.5V15h9v-4.5" fill="none" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="10.5" cy="19.5" r="1.6" fill="#22d3ee" />
        <circle cx="19.5" cy="10.5" r="2.1" fill="#34d399" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[17px] font-bold tracking-tight text-ink">
          Arch<span className="bg-linear-to-r from-logic to-cpu bg-clip-text text-transparent">Lab</span>
        </span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-dim rtl:text-[11px]">{t("Computer Architecture")}</span>
      </span>
    </span>
  );
}

export default function App() {
  const [page, setPage] = useState<ModuleId>(readHash);
  const { t, ts } = useLang();

  useEffect(() => {
    const onHash = () => setPage(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = useCallback((id: ModuleId) => {
    window.location.hash = `/${id}`;
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const m = getModule(page);
    document.title = page === "overview" ? ts("ArchLab — Interactive Computer Architecture") : `${ts(m.short)} · ArchLab`;
  }, [page, ts]);

  // only a page change jumps to the top — switching language keeps the reader where they were
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  // sidebar: one highlight slides to the active module (microinteractions.dev "tab indicator", vertical)
  const sideNav = useRef<HTMLElement>(null);
  const topNav = useRef<HTMLElement>(null);
  const [mark, setMark] = useState<{ y: number; h: number; live: boolean } | null>(null);
  useLayoutEffect(() => {
    const nav = sideNav.current;
    if (!nav) return;
    const measure = () => {
      const a = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setMark((m) => (a ? { y: a.offsetTop, h: a.offsetHeight, live: m !== null } : null));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [page]);
  // top bar: keep the active pill in view
  useEffect(() => {
    const nav = topNav.current;
    const a = nav?.querySelector('[aria-current="page"]');
    if (!nav || !a) return;
    // scroll only the pill row (scrollIntoView would also fight the page's scroll-to-top); rect maths works in RTL too
    const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    nav.scrollBy({ left: r.left + r.width / 2 - (n.left + n.width / 2), behavior: "smooth" });
  }, [page]);

  const idx = IDS.indexOf(page);
  const prev = idx > 0 ? MODULES[idx - 1] : null;
  const next = idx < MODULES.length - 1 ? MODULES[idx + 1] : null;

  return (
    <div className="min-h-screen lg:ps-[272px]">
      {/* sidebar (desktop) */}
      <aside className="fixed inset-y-0 start-0 hidden w-[272px] flex-col border-e border-line bg-bg/80 px-4 py-6 backdrop-blur lg:flex">
        <button onClick={() => go("overview")} className="group mb-4 self-start rounded-lg px-1 text-start" aria-label={ts("ArchLab home")}>
          <Logo />
        </button>
        <nav ref={sideNav} className="relative -mx-1 flex-1 space-y-1 overflow-y-auto px-1" aria-label={ts("Modules")}>
          {mark && (
            <span
              aria-hidden
              className={cn("pointer-events-none absolute inset-x-0 top-0 rounded-xl border bg-white/[0.06]", mark.live && "transition-[transform,height,border-color] duration-[250ms] ease-out-quint")}
              style={{ height: mark.h, transform: `translateY(${mark.y}px)`, borderColor: getModule(page).hex + "80" }}
            />
          )}
          {MODULES.map((m) => {
            const active = m.id === page;
            return (
              <button
                key={m.id}
                onClick={() => go(m.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex w-full items-start gap-3 rounded-xl border border-transparent px-3 py-1.5 text-start transition-colors duration-200",
                  !active && "hover:bg-white/[0.03]",
                )}
              >
                <span
                  className={cn("mt-0.5 flex h-6 w-8 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold transition-colors", active ? "text-bg" : cn(m.text, m.bgSoft))}
                  style={active ? { background: m.hex } : undefined}
                >
                  {m.num}
                </span>
                <span>
                  <span className={cn("block text-sm font-semibold leading-tight", active ? "text-ink" : "text-mute group-hover:text-ink")}>{t(m.short)}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-dim">{m.id === "overview" ? t("How the pieces fit") : t(m.question)}</span>
                </span>
              </button>
            );
          })}
        </nav>
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-dim">{t("Language")}</span>
          <LangToggle />
        </div>
        <div className="mt-3 rounded-xl border border-line bg-surface/60 p-3 text-[11px] leading-relaxed text-dim">
          {t("Every simulation runs live in your browser. Simplifications are called out where they occur — the structure is faithful, the numbers are textbook-typical.")}
        </div>
      </aside>

      {/* top bar (mobile / tablet) */}
      <div className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => go("overview")} className="group text-start" aria-label={ts("ArchLab home")}><Logo /></button>
          <LangToggle />
        </div>
        <nav ref={topNav} className="flex gap-1.5 overflow-x-auto px-3 pb-3" aria-label={ts("Modules")}>
          {MODULES.map((m) => {
            const active = m.id === page;
            return (
              <button
                key={m.id}
                onClick={() => go(m.id)}
                aria-current={active ? "page" : undefined}
                className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-200", active ? "text-bg" : "border-line text-mute hover:text-ink")}
                style={active ? { background: m.hex, borderColor: m.hex } : undefined}
              >
                {m.num !== "00" && <span className="me-1 font-mono opacity-70">{m.num}</span>}
                {t(m.short)}
              </button>
            );
          })}
        </nav>
      </div>

      <main className={cn("mx-auto px-4 py-6 sm:px-8 sm:py-10", page === "sim" ? "max-w-none" : "max-w-[1120px]")}>
        <div key={page} className="rise-in">
          {page === "overview" && <Overview go={go} />}
          {page === "logic" && <Logic />}
          {page === "digital" && <Digital />}
          {page === "cpu" && <CpuModule />}
          {page === "memory" && <Memory />}
          {page === "pipeline" && <PipelineModule />}
          {page === "io" && <Io />}
          {page === "videos" && <Videos />}
          {page === "sim" && <Sim />}
        </div>

        {/* prev / next */}
        <div className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <button onClick={() => go(prev.id)} className="group rounded-xl border border-line bg-surface/60 p-4 text-start transition hover:border-dim">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-dim"><ArrowCue back className="text-[13px]" />{t("Previous")}</div>
              <div className={cn("mt-1 font-semibold", prev.text)}>{prev.num !== "00" ? `${prev.num} · ` : ""}{t(prev.title)}</div>
            </button>
          ) : null}
          {next && (
            <button onClick={() => go(next.id)} className="group rounded-xl border border-line bg-surface/60 p-4 text-end transition hover:border-dim sm:col-start-2">
              <div className="flex items-center justify-end gap-1.5 text-[11px] uppercase tracking-widest text-dim">{t("Next")}<ArrowCue className="text-[13px]" /></div>
              <div className={cn("mt-1 font-semibold", next.text)}>{next.num} · {t(next.title)}</div>
            </button>
          )}
        </div>
        <footer className="mt-6 text-center text-xs text-dim">
          {t("ArchLab · an interactive tour of computer architecture · built with React, SVG and Tailwind")}
        </footer>
      </main>
    </div>
  );
}
