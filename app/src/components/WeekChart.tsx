// Eaten versus burned for the days of this week so far (S3-AC6). Plain SVG bars, no chart library.
// Today's pair is full strength; earlier days are a little softer; days that have not happened are empty.
const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const W = 300;
const H = 130;
const PAD = { left: 6, right: 6, top: 8, bottom: 22 };

export default function WeekChart({
  eaten,
  burned,
  todayIndex,
}: {
  eaten: (number | null)[];
  burned: (number | null)[];
  todayIndex: number;
}) {
  const max = Math.max(1, ...eaten.map((v) => v ?? 0), ...burned.map((v) => v ?? 0)) * 1.05;
  const slot = (W - PAD.left - PAD.right) / 7;
  const bar = 13;
  const plotH = H - PAD.top - PAD.bottom;
  const h = (v: number) => Math.max(3, (v / max) * plotH);
  const summary = `Eaten versus burned, days so far this week. Today: ${eaten[todayIndex] ?? 0} eaten, ${burned[todayIndex] ?? 0} burned.`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="w-full">
        {LETTERS.map((l, i) => {
          const cx = PAD.left + slot * i + slot / 2;
          const e = eaten[i];
          const b = burned[i];
          const op = i === todayIndex ? 1 : 0.55;
          return (
            <g key={i}>
              {b !== null && <rect className="bar-col" style={{ "--i": i } as React.CSSProperties} x={cx - bar - 1} y={PAD.top + plotH - h(b)} width={bar} height={h(b)} rx={5} fill="var(--burn)" opacity={op} />}
              {e !== null && <rect className="bar-col" style={{ "--i": i } as React.CSSProperties} x={cx + 1} y={PAD.top + plotH - h(e)} width={bar} height={h(e)} rx={5} fill="var(--accent)" opacity={op} />}
              {b === null && e === null && <rect x={cx - 6} y={PAD.top + plotH - 4} width={12} height={4} rx={2} fill="var(--card2)" />}
              <text x={cx} y={H - 6} fontSize="11" textAnchor="middle" fill={i === todayIndex ? "var(--ink)" : "var(--muted)"} fontWeight={i === todayIndex ? 800 : 500}>
                {l}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex gap-4 text-xs font-medium text-muted">
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-burn" />Burned</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-accent" />Eaten</span>
        <span className="ml-auto">This week so far</span>
      </figcaption>
    </figure>
  );
}
