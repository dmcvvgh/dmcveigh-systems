// An original avatar character drawn as SVG from a few parts. Used inside the round Avatar.
import type { Sprite as SpriteData } from "@/lib/sprite";

function darker(hex: string): string {
  const n = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.78));
  return "#" + n.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export default function Sprite({ s, size = 44 }: { s: SpriteData; size?: number }) {
  const ink = "#1b1b1b";
  const shade = darker(s.skin);
  const hairShade = darker(s.hairColor);
  const back = s.hair === "long" || s.hair === "bun" || s.hair === "curly";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Your avatar" style={{ display: "block" }}>
      {/* hair behind the head */}
      {s.hair === "long" && <path d="M18 30c0-12 6-18 14-18s14 6 14 18v22H18z" fill={s.hairColor} />}
      {s.hair === "bun" && <circle cx="32" cy="9" r="6" fill={s.hairColor} />}
      {s.hair === "curly" && [[19, 22, 6], [26, 14, 7], [38, 14, 7], [45, 22, 6], [18, 31, 5], [46, 31, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={s.hairColor} />)}

      {/* shoulders and outfit */}
      {s.outfit === "tank" && <path d="M10 64c0-10 8-15 22-15s22 5 22 15z" fill={s.skin} />}
      <path d={s.outfit === "tank" ? "M20 64l2-14c3 1.5 6 2 10 2s7-.5 10-2l2 14z" : "M8 64c0-11 9-16 24-16s24 5 24 16z"} fill={s.outfitColor} />
      {s.outfit === "jersey" && <path d="M8 62c.5-4 1.5-6 3.5-8l4 2c-2 2-3 4-3.5 6zM56 62c-.5-4-1.5-6-3.5-8l-4 2c2 2 3 4 3.5 6z" fill={ink} opacity=".35" />}
      {s.outfit === "jersey" && <path d="M26 49.5h12l-1 14.5H27z" fill="#fff" opacity=".85" />}
      {s.outfit === "hoodie" && <path d="M19 50c2-4 8-6 13-6s11 2 13 6c-4 4-9 6-13 6s-9-2-13-6z" fill={darker(s.outfitColor)} />}
      {s.outfit === "hoodie" && <path d="M29 54v10M35 54v10" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />}
      {s.outfit === "tee" && <path d="M25 49c1 4 4 6 7 6s6-2 7-6z" fill={darker(s.outfitColor)} opacity=".6" />}

      {/* neck and head */}
      <rect x="27" y="40" width="10" height="11" rx="3" fill={shade} />
      <ellipse cx="32" cy="29" rx="12.5" ry="14" fill={s.skin} />
      <ellipse cx="19.7" cy="30" rx="2" ry="3" fill={s.skin} />
      <ellipse cx="44.3" cy="30" rx="2" ry="3" fill={s.skin} />

      {/* hair in front */}
      {s.hair === "short" && <path d="M19.5 28c-1-11 5-17 12.5-17s13.5 6 12.5 17c-2-5-5-8-12.5-8s-10.5 3-12.5 8z" fill={s.hairColor} />}
      {s.hair === "spiky" && <path d="M19.5 28l-2-9 6 3 2-9 5 6 3-8 3 8 5-6 2 9 6-3-2 9c-2-5-5-8-12.5-8s-10.5 3-12.5 8z" fill={s.hairColor} transform="translate(0 2) scale(1 .95)" />}
      {s.hair === "bun" && <path d="M19.5 28c-1-11 5-17 12.5-17s13.5 6 12.5 17c-2-5-5-8-12.5-8s-10.5 3-12.5 8z" fill={s.hairColor} />}
      {s.hair === "long" && <path d="M19.5 30c-1-12 5-18 12.5-18s13.5 6 12.5 18c-1-4-3-9-12.5-9s-11.5 5-12.5 9z" fill={s.hairColor} />}
      {s.hair === "mohawk" && <path d="M28 21c0-6 1.5-12 4-12s4 6 4 12c-1-1-2.5-1.5-4-1.5s-3 .5-4 1.5z" fill={s.hairColor} />}
      {s.hair === "curly" && <path d="M20 27c0-6 5-9 12-9s12 3 12 9c-2-3-5-4-12-4s-10 1-12 4z" fill={s.hairColor} />}
      {back && s.hair === "bun" && <circle cx="32" cy="9" r="1.2" fill={hairShade} />}

      {/* face */}
      {s.accessory !== "shades" && (
        <>
          <circle cx="26.5" cy="31" r="1.7" fill={ink} />
          {s.face === "wink" ? <path d="M35 31.2c1-1.2 2.6-1.2 3.6 0" stroke={ink} strokeWidth="1.6" strokeLinecap="round" fill="none" /> : <circle cx="37.5" cy="31" r="1.7" fill={ink} />}
        </>
      )}
      {s.face === "grin" ? <path d="M26.5 37c1.5 4.5 9.5 4.5 11 0z" fill={ink} /> : s.face === "cool" ? <path d="M28.5 38.5h7" stroke={ink} strokeWidth="1.8" strokeLinecap="round" /> : <path d="M27.5 37.5c2.5 3 6.5 3 9 0" stroke={ink} strokeWidth="1.8" strokeLinecap="round" fill="none" />}
      <ellipse cx="23.5" cy="36" rx="2.4" ry="1.5" fill="#ff7b7b" opacity=".25" />
      <ellipse cx="40.5" cy="36" rx="2.4" ry="1.5" fill="#ff7b7b" opacity=".25" />

      {/* accessories */}
      {s.accessory === "headband" && <path d="M19.7 23c4-3 20.6-3 24.6 0l-.4 3.4c-4-2.6-19.8-2.6-23.8 0z" fill={s.outfitColor} />}
      {s.accessory === "bandana" && <path d="M19.5 24c4-4 21-4 25 0l-.5 4c-4-2.5-20-2.5-24 0zM42 25l5 3-5 1z" fill={s.outfitColor} />}
      {s.accessory === "shades" && (
        <g fill={ink}>
          <rect x="20.5" y="27.5" width="10" height="6.5" rx="3" />
          <rect x="33.5" y="27.5" width="10" height="6.5" rx="3" />
          <rect x="30" y="29" width="4" height="1.6" />
        </g>
      )}
      {s.accessory === "cap" && (
        <g>
          <path d="M19.5 26c0-9 5-14 12.5-14s12.5 5 12.5 14c-4-2-8-2.5-12.5-2.5S23.5 24 19.5 26z" fill={s.outfitColor} />
          <path d="M34 24.5c5 0 10 1 13 3.5-4 1-9 .5-13-1z" fill={darker(s.outfitColor)} />
        </g>
      )}
      {s.accessory === "headphones" && (
        <g>
          <path d="M18.5 30c-1-12 5-19 13.5-19s14.5 7 13.5 19" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <rect x="15.5" y="27" width="6" height="10" rx="3" fill={s.outfitColor} stroke={ink} strokeWidth="1.2" />
          <rect x="42.5" y="27" width="6" height="10" rx="3" fill={s.outfitColor} stroke={ink} strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}
