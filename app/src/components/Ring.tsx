// A progress ring: a big number in the middle, an arc around it. Pure SVG, no library.
// value / goal decides how much of the ring is filled; going over the goal turns it to the "over" colour.
export default function Ring({
  value, goal, size = 200, stroke = 16, color = "var(--accent)", over = false, children, label,
}: {
  value: number; goal: number; size?: number; stroke?: number; color?: string; over?: boolean; children?: React.ReactNode; label: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = goal > 0 ? Math.min(Math.max(value / goal, 0), 1) : 0;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--card2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={over ? "var(--danger)" : color} strokeWidth={stroke}
          className="ring-arc" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} style={{ "--circ": c } as React.CSSProperties} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
