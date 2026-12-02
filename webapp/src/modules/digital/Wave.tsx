import type { ReactNode } from "react";

/** A row of a timing diagram: one value per time slot. null = undefined/forbidden (hatched), "z" = high impedance (mid line). */
export interface WaveRow {
  label: string;
  values: (number | null | "z")[];
  color?: string;
}

/**
 * Step waveforms on a shared time axis. `marks` draws vertical guides (e.g. clock edges);
 * `shade` highlights time ranges (e.g. a glitch or a setup/hold window).
 */
export function Wave({
  rows,
  slot = 14,
  rowH = 30,
  marks = [],
  shade = [],
  cursor,
  labelW = 54,
  children,
}: {
  rows: WaveRow[];
  slot?: number;
  rowH?: number;
  marks?: number[];
  shade?: { from: number; to: number; color: string }[];
  cursor?: number;
  labelW?: number;
  children?: ReactNode;
}) {
  const T = Math.max(...rows.map((r) => r.values.length));
  const W = labelW + T * slot + 8;
  const H = rows.length * rowH + 6;
  return (
    <div dir="ltr" className="overflow-x-auto">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-none">
        {shade.map((s, i) => (
          <rect key={i} x={labelW + s.from * slot} y={0} width={(s.to - s.from) * slot} height={H} fill={s.color} opacity={0.16} />
        ))}
        {marks.map((m) => (
          <line key={m} x1={labelW + m * slot} x2={labelW + m * slot} y1={0} y2={H} stroke="#2f3f6e" strokeDasharray="3 4" />
        ))}
        {cursor !== undefined && <line x1={labelW + cursor * slot} x2={labelW + cursor * slot} y1={0} y2={H} stroke="#fbbf24" strokeWidth={1.5} />}
        {rows.map((r, k) => {
          const y0 = k * rowH + 6;
          const hi = y0 + 4;
          const lo = y0 + rowH - 10;
          const mid = (hi + lo) / 2;
          const color = r.color ?? "#22d3ee";
          const yOf = (v: number | null | "z") => (v === "z" || v === null ? mid : v ? hi : lo);
          let d = "";
          r.values.forEach((v, t) => {
            const x = labelW + t * slot;
            const y = yOf(v);
            d += t === 0 ? `M${x} ${y}` : ` L${x} ${y}`;
            d += ` L${x + slot} ${y}`;
          });
          return (
            <g key={k}>
              <text x={labelW - 8} y={mid + 4} fontSize={12} fontWeight={700} fill="#98a4cb" textAnchor="end" fontFamily="JetBrains Mono, monospace">
                {r.label}
              </text>
              <line x1={labelW} x2={W - 8} y1={lo} y2={lo} stroke="#1a2547" />
              {r.values.map((v, t) =>
                v === null ? <rect key={t} x={labelW + t * slot} y={hi} width={slot} height={lo - hi} fill="#fb7185" opacity={0.25} /> : null,
              )}
              <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
            </g>
          );
        })}
        {children}
      </svg>
    </div>
  );
}

/** Clock with period `p` slots, rising at t = p/2, 3p/2, … (low first). */
export const clockWave = (T: number, p: number) => Array.from({ length: T }, (_, t) => (Math.floor(t / (p / 2)) % 2 === 1 ? 1 : 0));
