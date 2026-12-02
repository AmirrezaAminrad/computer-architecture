import { useState } from "react";
import { Panel } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { cn } from "../../utils/cn";

type K = "SISD" | "SIMD" | "MISD" | "MIMD";
const INFO: Record<K, { name: string; what: string; ex: string; cu: number; pu: number; shared: boolean }> = {
  SISD: { name: "Single instruction, single data", what: "One control unit, one processing unit: the classic von Neumann machine. Pipelining can still overlap its work.", ex: "a simple microcontroller; the Basic Computer of 3.7", cu: 1, pu: 1, shared: false },
  SIMD: { name: "Single instruction, multiple data", what: "One control unit broadcasts each instruction to many processing elements, each working on its own data.", ex: "array processors, vector units, GPU lanes, SSE/AVX", cu: 1, pu: 4, shared: false },
  MISD: { name: "Multiple instruction, single data", what: "Several processors apply different instructions to the same data stream. Mostly of theoretical interest.", ex: "rare: redundant fault-tolerant checkers", cu: 3, pu: 3, shared: true },
  MIMD: { name: "Multiple instruction, multiple data", what: "Independent processors, each with its own program and data, cooperating through shared memory or messages.", ex: "multicore CPUs, clusters", cu: 3, pu: 3, shared: false },
};

function Diagram({ k }: { k: K }) {
  const { cu, pu, shared } = INFO[k];
  const W = 320;
  const colX = (i: number, n: number) => 20 + ((W - 40) / n) * (i + 0.5);
  return (
    <svg viewBox={`0 0 ${W} 150`} className="w-full" style={{ direction: "ltr" }} role="img" aria-label={k}>
      {Array.from({ length: cu }, (_, i) => (
        <g key={`c${i}`}>
          <rect x={colX(i, cu) - 30} y={8} width={60} height={26} rx={6} fill="#a78bfa22" stroke="#a78bfa" />
          <text x={colX(i, cu)} y={25} textAnchor="middle" fontSize={11} fill="#a78bfa" fontWeight={700}>CU</text>
        </g>
      ))}
      {Array.from({ length: pu }, (_, i) => {
        const x = colX(i, pu);
        const from = cu === 1 ? colX(0, 1) : colX(i, cu);
        return (
          <g key={`p${i}`}>
            <line x1={from} y1={34} x2={x} y2={62} stroke="#a78bfa" strokeWidth={1.5} />
            <rect x={x - 26} y={62} width={52} height={26} rx={6} fill="#34d39922" stroke="#34d399" />
            <text x={x} y={79} textAnchor="middle" fontSize={11} fill="#34d399" fontWeight={700}>PU</text>
            <line x1={x} y1={88} x2={shared ? W / 2 : x} y2={116} stroke="#38bdf8" strokeWidth={1.5} />
            {!shared && <rect x={x - 22} y={116} width={44} height={24} rx={5} fill="#38bdf822" stroke="#38bdf8" />}
            {!shared && <text x={x} y={132} textAnchor="middle" fontSize={10} fill="#38bdf8">MM</text>}
          </g>
        );
      })}
      {shared && (
        <g>
          <rect x={W / 2 - 40} y={116} width={80} height={24} rx={5} fill="#38bdf822" stroke="#38bdf8" />
          <text x={W / 2} y={132} textAnchor="middle" fontSize={10} fill="#38bdf8">MM</text>
        </g>
      )}
    </svg>
  );
}

export function Flynn() {
  const { t } = useLang();
  const [k, setK] = useState<K>("SIMD");
  return (
    <Panel bodyClassName="grid items-start grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div>
        <div className="grid grid-cols-[auto_1fr_1fr] gap-1.5 text-center text-xs">
          <span />
          <span className="text-dim">{t("single data")}</span>
          <span className="text-dim">{t("multiple data")}</span>
          {(["S", "M"] as const).map((ins) => (
            <div key={ins} className="contents">
              <span className="self-center pe-1 text-end text-dim">{ins === "S" ? t("single instruction") : t("multiple instruction")}</span>
              {(["SD", "MD"] as const).map((d) => {
                const id = `${ins}I${d}` as K;
                return (
                  <button key={id} type="button" onClick={() => setK(id)}
                    className={cn("rounded-xl border py-4 font-mono text-lg font-bold transition-all", k === id ? "border-pipe bg-pipe/15 text-pipe" : "border-line text-mute hover:border-dim")}>
                    {id}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-dim">{t("Flynn sorts computers by how many instruction streams and data streams are active at once. Pick a box.")}</p>
      </div>
      <div className="space-y-2">
        <Diagram k={k} />
        <div className="text-sm font-bold text-ink">{k}: {t(INFO[k].name)}</div>
        <p className="text-sm leading-relaxed text-mute">{t(INFO[k].what)}</p>
        <p className="text-xs text-dim"><b className="text-mute">{t("Examples:")}</b> {t(INFO[k].ex)}</p>
      </div>
    </Panel>
  );
}
