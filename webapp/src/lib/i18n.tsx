import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { FA } from "./strings/fa";

export type Lang = "en" | "fa";
const STORAGE_KEY = "archlab.lang";

interface LangCtx {
  lang: Lang;
  isFa: boolean;
  setLang: (l: Lang) => void;
  /** Translate: looks the English string up in the Farsi dictionary, falls back to the key itself. Returns ReactNode. */
  t: (key: string) => ReactNode;
  /** String-only variant for props typed as `string` (tooltips, document.title). */
  ts: (key: string) => string;
  /** Translate a "{param}"-templated string with substitutions. */
  tf: (key: string, params: Record<string, string | number>) => string;
}

const Ctx = createContext<LangCtx | null>(null);

function readStored(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "fa" || v === "en") return v;
  } catch {
    /* private mode — default below */
  }
  return "en";
}

function applyDocLang(l: Lang) {
  const el = document.documentElement;
  el.lang = l;
  el.dir = l === "fa" ? "rtl" : "ltr";
}

/** The section (or other block) the reader is looking at, and where it sits on screen. */
function readingAnchor(): { el: Element; top: number } | null {
  const main = document.querySelector("main");
  if (!main) return null;
  const r = main.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(window.innerHeight * 0.3, 240));
  const el = hit?.closest("section, header, main > div > *") ?? null;
  return el ? { el, top: el.getBoundingClientRect().top } : null;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStored);
  const current = useRef(lang);

  useEffect(() => {
    applyDocLang(lang);
    const title = "ArchLab — Interactive Computer Architecture";
    const faTitle = FA[title];
    document.title = lang === "fa" && typeof faTitle === "string" ? faTitle : title;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  // Swap language in one synchronous commit, keep the reader's place (text reflows when the direction flips),
  // and crossfade old → new where the browser supports view transitions.
  const setLang = useCallback((l: Lang) => {
    if (l === current.current) return;
    current.current = l;
    const anchor = readingAnchor();
    const swap = () => {
      flushSync(() => setLangState(l));
      applyDocLang(l);
      if (anchor?.el.isConnected) {
        const dy = anchor.el.getBoundingClientRect().top - anchor.top;
        if (Math.abs(dy) > 1) window.scrollTo({ top: window.scrollY + dy, behavior: "instant" });
      }
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) swap();
    else document.startViewTransition(swap);
  }, []);

  const t = useCallback(
    (key: string): ReactNode => (lang === "fa" ? (FA[key] ?? key) : key),
    [lang],
  );
  const ts = useCallback(
    (key: string): string => {
      if (lang !== "fa") return key;
      const v = FA[key];
      return typeof v === "string" ? v : key;
    },
    [lang],
  );
  const tf = useCallback(
    (key: string, params: Record<string, string | number>): string => {
      let s = ts(key);
      for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
      return s;
    },
    [ts],
  );

  const value = useMemo(() => ({ lang, isFa: lang === "fa", setLang, t, ts, tf }), [lang, setLang, t, ts, tf]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang must be used inside <LanguageProvider>");
  return c;
}
