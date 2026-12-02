import type { ReactNode } from "react";

/** A timing diagram. Bit signals take 0/1 per slot; bus signals take a label (valid data) or null (no data). */
export interface Sig {
  name: ReactNode;
  color: string;
  bus?: boolean;
  v: (number | string | null)[];
}

const ROW = 30;
const HI = 6;
const LO = 24;

export function Wave({ sigs, upto, slotW = 26, nameW = 112, marks }: { sigs: Sig[]; upto?: number; slotW?: number; nameW?: number; marks?: { at: number; label: string; color?: string }[] }) {
  const slots = Math.max(...sigs.map((s) => s.v.length));
  const W = nameW + slots * slotW + 4;
  const H = sigs.length * ROW + (marks ? 16 : 4);
  const shown = upto ?? slots;
  return (
    <div dir="ltr" className="overflow-x-auto">
      <svg width={W} height={H} className="block font-mono">
        {sigs.map((s, r) => {
          const y0 = r * ROW;
          const x = (k: number) => nameW + k * slotW;
          const parts: ReactNode[] = [];
          if (s.bus) {
            for (let k = 0; k < s.v.length; k++) {
              const val = s.v[k];
              const prev = k > 0 ? s.v[k - 1] : null;
              const next = k + 1 < s.v.length ? s.v[k + 1] : null;
              const op = k < shown ? 1 : 0.15;
              if (val === null) {
                parts.push(<line key={k} x1={x(k)} x2={x(k + 1)} y1={y0 + (HI + LO) / 2} y2={y0 + (HI + LO) / 2} stroke={s.color} strokeDasharray="3 3" opacity={op * 0.6} />);
              } else {
                const l = prev === val ? x(k) : x(k) + 4;
                const rr = next === val ? x(k + 1) : x(k + 1) - 4;
                parts.push(
                  <g key={k} opacity={op}>
                    <path d={`M${l} ${y0 + HI}H${rr}${next === val ? "" : `L${x(k + 1)} ${y0 + (HI + LO) / 2}L${rr} ${y0 + LO}`}H${l}${prev === val ? "" : `L${x(k)} ${y0 + (HI + LO) / 2}Z`}`} fill={s.color + "22"} stroke={s.color} strokeWidth={1.5} />
                    {prev !== val && (
                      <text x={x(k) + 6} y={y0 + 19} fontSize={10} fill={s.color} fontWeight={700}>
                        {val}
                      </text>
                    )}
                  </g>,
                );
              }
            }
          } else {
            let d = "";
            for (let k = 0; k < s.v.length; k++) {
              const y = y0 + (s.v[k] ? HI : LO);
              d += k === 0 ? `M${x(0)} ${y}` : `V${y}`;
              d += `H${x(k + 1)}`;
            }
            parts.push(<path key="w" d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" clipPath={`url(#wv-${r})`} />);
            parts.push(<path key="g" d={d} fill="none" stroke={s.color} strokeWidth={2} opacity={0.15} />);
          }
          return (
            <g key={r}>
              <defs>
                <clipPath id={`wv-${r}`}>
                  <rect x={0} y={y0} width={nameW + shown * slotW} height={ROW} />
                </clipPath>
              </defs>
              <text x={0} y={y0 + 19} fontSize={11} fill={s.color} fontWeight={600}>
                {s.name}
              </text>
              {parts}
            </g>
          );
        })}
        {marks?.map((m, i) => (
          <g key={i}>
            <line x1={nameW + m.at * slotW} x2={nameW + m.at * slotW} y1={0} y2={H - 12} stroke={m.color ?? "#62709b"} strokeDasharray="2 3" />
            <text x={nameW + m.at * slotW} y={H - 2} fontSize={9} textAnchor="middle" fill={m.color ?? "#62709b"}>
              {m.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
