// A thick rounded progress bar with a label row above it.
export default function Bar({ label, value, goal, color = "var(--accent)", unit = "" }: { label: string; value: number; goal: number; color?: string; unit?: string }) {
  const pct = goal > 0 ? Math.min(100, Math.max(0, (value / goal) * 100)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-muted"><b className="text-ink">{Math.round(value).toLocaleString("en-US")}</b> / {Math.round(goal).toLocaleString("en-US")}{unit}</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-card2" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={Math.round(goal)} aria-valuenow={Math.round(value)}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: "width .6s ease" }} />
      </div>
    </div>
  );
}
