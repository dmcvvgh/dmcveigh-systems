"use client";
// Line chart of one measurement over time (weight or body fat). Plain SVG, no chart library.
// One series, so no legend box: the heading names it. Hover or keyboard focus shows a tooltip;
// the table below the chart has every value without needing a pointer.
import { useState } from "react";
import { KIND_INFO, scaleFor, type Point, type ProgressKind } from "@/lib/progress";

const W = 320;
const H = 190;
const PAD = { left: 38, right: 14, top: 14, bottom: 26 };
const LINE = "var(--accent-fg)"; // the accent colour, so it follows the chosen theme
const SURFACE = "var(--card)"; // used as the ring round each dot

function shortDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ProgressChart({ points, kind }: { points: Point[]; kind: ProgressKind }) {
  const [active, setActive] = useState<number | null>(null);
  const info = KIND_INFO[kind];
  const s = scaleFor(points);
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (t: number) => (s.maxT === s.minT ? PAD.left + plotW / 2 : PAD.left + ((t - s.minT) / (s.maxT - s.minT)) * plotW);
  const y = (v: number) => PAD.top + (1 - (v - s.yMin) / (s.yMax - s.yMin)) * plotH;
  const ticks = [0, 1, 2, 3].map((i) => s.yMin + ((s.yMax - s.yMin) * i) / 3);
  const last = points[points.length - 1];
  // Put the latest value on the empty side of the line: below the point when the line comes down to it.
  const comingDown = points.length > 1 && last.value < points[points.length - 2].value;
  const summary = `${info.label} over time. ${points.length} measurements, latest ${last.value} ${info.unit} on ${shortDate(last.date)}.`;

  // The pointer picks the nearest point by its x position, so the reader never has to hit a tiny dot.
  function nearest(clientX: number, rect: DOMRect) {
    const px = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(x(p.t) - px) < Math.abs(x(points[best].t) - px)) best = i; });
    setActive(best);
  }

  const a = active === null ? null : points[active];

  return (
    <figure className="relative mt-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={summary}
        className="w-full touch-none rounded-3xl bg-card"
        onPointerMove={(e) => nearest(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => nearest(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setActive(null)}
      >
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeOpacity="0.6" strokeWidth="1" />
            <text x={PAD.left - 5} y={y(v) + 3} fontSize="9" textAnchor="end" fill="var(--muted)">{Math.round(v * 10) / 10}</text>
          </g>
        ))}
        <text x={PAD.left} y={H - 7} fontSize="9" textAnchor={points.length === 1 ? "middle" : "start"} fill="var(--muted)" transform={points.length === 1 ? `translate(${plotW / 2},0)` : undefined}>{shortDate(points[0].date)}</text>
        {points.length > 1 && <text x={W - PAD.right} y={H - 7} fontSize="9" textAnchor="end" fill="var(--muted)">{shortDate(last.date)}</text>}

        {a && <line x1={x(a.t)} x2={x(a.t)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--line)" strokeWidth="1" />}
        {points.length > 1 && (
          <polyline fill="none" stroke={LINE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" points={points.map((p) => `${x(p.t)},${y(p.value)}`).join(" ")} />
        )}
        {points.map((p, i) => (
          <circle
            key={p.id}
            cx={x(p.t)}
            cy={y(p.value)}
            r={active === i ? 5 : 4}
            fill={LINE}
            stroke={SURFACE}
            strokeWidth="2"
            tabIndex={0}
            role="img"
            aria-label={`${shortDate(p.date)}: ${p.value} ${info.unit}`}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
          />
        ))}
        {/* The latest value is labeled directly; the rest come from the tooltip and the table. */}
        <text x={Math.min(x(last.t), W - PAD.right - 2)} y={y(last.value) + (comingDown ? 17 : -9)} fontSize="10" fontWeight="800" textAnchor="end" fill="var(--ink)">{last.value} {info.unit}</text>
      </svg>
      {a && (
        <div
          className="pointer-events-none absolute top-1 rounded-lg bg-card2 px-2 py-1 text-xs shadow-lg ring-1 ring-line"
          style={{ left: `${Math.min(Math.max((x(a.t) / W) * 100, 18), 82)}%`, transform: "translateX(-50%)" }}
        >
          <b className="block text-sm text-ink">{a.value} {info.unit}</b>
          <span className="text-muted">{shortDate(a.date)}</span>
        </div>
      )}
    </figure>
  );
}
