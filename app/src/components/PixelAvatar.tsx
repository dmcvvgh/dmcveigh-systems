// A fitness pixel-art avatar: a 16 x 16 grid drawn as crisp squares.
import type { PixelArt } from "@/lib/pixelArt";

export default function PixelAvatar({ art, size = 44 }: { art: PixelArt; size?: number }) {
  return (
    <svg viewBox="-2 -2 20 20" width={size} height={size} role="img" aria-label={`${art.label} avatar`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {art.grid.flatMap((row, y) =>
        [...row].map((ch, x) => (ch === "." || !art.palette[ch] ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={art.palette[ch]} />)),
      )}
    </svg>
  );
}
