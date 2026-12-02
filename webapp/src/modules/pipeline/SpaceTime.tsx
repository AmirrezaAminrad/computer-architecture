import { cn } from "../../utils/cn";

/* A small space-time diagram: one row per task (or per segment), one column per clock. */

export interface STRow {
  label: string;
  start: number; // first clock (0-based)
  cells: string[]; // one label per consecutive clock
  dim?: boolean; // e.g. a NOP
}

const PALETTE = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399", "#fb7185", "#f472b6", "#22d3ee", "#a3e635"];

export function SpaceTime({ rows, colorOf, highlight }: { rows: STRow[]; colorOf?: (cell: string, i: number) => string; highlight?: number }) {
  const cols = Math.max(1, ...rows.map((r) => r.start + r.cells.length));
  return (
    <div className="overflow-x-auto" dir="ltr">
      <table className="border-separate border-spacing-[2px] font-mono text-[10px]">
        <thead>
          <tr>
            <th />
            {Array.from({ length: cols }, (_, c) => (
              <th key={c} className={cn("w-7 text-center font-normal", highlight === c + 1 ? "text-ink" : "text-dim")}>{c + 1}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>
              <td className={cn("whitespace-nowrap pe-2 text-end text-[11px]", r.dim ? "text-dim" : "text-mute")}>{r.label}</td>
              {Array.from({ length: cols }, (_, c) => {
                const k = c - r.start;
                const cell = k >= 0 && k < r.cells.length ? r.cells[k] : null;
                const col = cell ? (colorOf ? colorOf(cell, k) : PALETTE[k % PALETTE.length]) : "";
                return (
                  <td
                    key={c}
                    className={cn("h-6 w-7 rounded text-center", !cell && "bg-line/30")}
                    style={cell ? { background: col + (r.dim ? "22" : "33"), color: r.dim ? "#62709b" : col, border: `1px solid ${col}${r.dim ? "33" : "77"}` } : undefined}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
