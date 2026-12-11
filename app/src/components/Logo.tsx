// The Macro logo. Wordmark (primary) and app mark (secondary), drawn as shapes outlined from Geist ExtraBold
// so they look the same everywhere and need no font. The wordmark takes its colours from the theme:
// "mac" follows the accent colour, "r" and the ring follow the text colour.

export function Wordmark({ className, animated = false }: { className?: string; animated?: boolean }) {
  // animated: the letters rise in one after another and the ring fills (turned off by the Animations switch).
  const g = (i: number) => (animated ? { className: "wm-letter", style: { "--i": i } as React.CSSProperties } : {});
  return (
    <svg viewBox="61 -552 3003 564" role="img" aria-label="Macro" className={className}>
      {/* "mac" */}
      <g {...g(0)}>
      <path transform="translate(0 0) scale(1 -1)" fill="var(--accent-fg)" d="M60.8 0V538H215.4L220.8 410.4L207.2 417.6Q217.8 460 240.3 489.5Q262.8 519 294.6 534.5Q326.4 550 364 550Q430.6 550 471.3 510.8Q512 471.6 523.8 406L504.6 404.6Q514.2 452.2 536.9 484.5Q559.6 516.8 592.4 533.4Q625.2 550 665.2 550Q719.8 550 760.4 526.9Q801 503.8 823.8 458.4Q846.6 413 846.6 345.8V0H674.6V296.6Q674.6 356.6 658.2 386.3Q641.8 416 603.6 416Q579.4 416 563.1 402Q546.8 388 538.2 360.9Q529.6 333.8 529.6 295.4V0H376.8V295.4Q376.8 355.2 361.4 385.6Q346 416 307 416Q282.8 416 266.5 402Q250.2 388 241.5 360.8Q232.8 333.6 232.8 295.4V0Z" />
      </g>
      <g {...g(1)}>
      <path transform="translate(884 0) scale(1 -1)" fill="var(--accent-fg)" d="M226.2 -12Q141.8 -12 88.1 26.8Q34.4 65.6 34.4 135.2Q34.4 206.4 80.4 245Q126.4 283.6 214.2 302L381.4 336.2Q381.4 383.2 360.7 407.4Q340 431.6 301.8 431.6Q263.6 431.6 242.4 413.5Q221.2 395.4 214.8 360.6L43.4 366.8Q59.2 460.2 125.9 505.1Q192.6 550 301.8 550Q427.8 550 490.6 492.9Q553.4 435.8 553.4 322.8V152.6Q553.4 128.2 561.5 120.3Q569.6 112.4 584.6 112.4H597.6V0Q589.6 -2.6 571.8 -4.7Q554 -6.8 536.8 -6.8Q506.4 -6.8 477.1 3.5Q447.8 13.8 429 41.5Q410.2 69.2 410.2 121.2L423.4 108Q413.2 71.6 387.8 44.5Q362.4 17.4 322 2.7Q281.6 -12 226.2 -12ZM271 100.4Q303.2 100.4 327.9 113.3Q352.6 126.2 367 151.3Q381.4 176.4 381.4 213.2V235.2L276.6 211.2Q245.8 204.4 228.5 189.5Q211.2 174.6 211.2 151.2Q211.2 127 226.1 113.7Q241 100.4 271 100.4Z" />
      </g>
      <g {...g(2)}>
      <path transform="translate(1470 0) scale(1 -1)" fill="var(--accent-fg)" d="M316.6 -12Q231.4 -12 168.1 22.8Q104.8 57.6 69.6 120.9Q34.4 184.2 34.4 269Q34.4 353.8 69.6 416.6Q104.8 479.4 168.1 514.7Q231.4 550 316.6 550Q391.2 550 450.3 523.7Q509.4 497.4 546.2 448.8Q583 400.2 590.4 331.6L413.6 324Q407 373 381.2 397.5Q355.4 422 316.6 422Q266 422 238.6 381.9Q211.2 341.8 211.2 269Q211.2 195.4 238.6 155.3Q266 115.2 316.6 115.2Q356.2 115.2 382.4 140Q408.6 164.8 413.6 217.6L590.4 211.6Q583.8 143 547.8 92.7Q511.8 42.4 452.7 15.2Q393.6 -12 316.6 -12Z" />
      </g>
      {/* "r" and the ring that is the "o" */}
      <g {...g(3)}>
      <path transform="translate(2062 0) scale(1 -1)" fill="var(--ink)" d="M60.8 0V538H226L231.6 375.2L218.8 377.4Q232.8 463 265.9 500.5Q299 538 358.2 538H405.4V398.8H356.8Q314.4 398.8 287.1 389.1Q259.8 379.4 246.3 356.9Q232.8 334.4 232.8 295.2V0Z" />
      </g>
      <circle cx="2794" cy="-270" r="195" fill="none" stroke="var(--line)" strokeWidth="150" />
      <circle cx="2794" cy="-270" r="195" fill="none" stroke="var(--ink)" strokeWidth="150" strokeLinecap="round" strokeDasharray="858 1225" className={animated ? "wm-ring" : undefined} transform="rotate(-90 2794 -270)" />
    </svg>
  );
}

/** The app mark: a lime "m" with the ring turned into a "c", on a dark tile. Fixed brand colours. */
export function AppMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" role="img" aria-label="Macro" className={className}>
      <rect width="160" height="160" rx="40" fill="#171a20"/><path transform="translate(9.21 124) scale(0.112 -0.112)" fill="#c6f432" d="M60.8 0V538H215.4L220.8 410.4L207.2 417.6Q217.8 460 240.3 489.5Q262.8 519 294.6 534.5Q326.4 550 364 550Q430.6 550 471.3 510.8Q512 471.6 523.8 406L504.6 404.6Q514.2 452.2 536.9 484.5Q559.6 516.8 592.4 533.4Q625.2 550 665.2 550Q719.8 550 760.4 526.9Q801 503.8 823.8 458.4Q846.6 413 846.6 345.8V0H674.6V296.6Q674.6 356.6 658.2 386.3Q641.8 416 603.6 416Q579.4 416 563.1 402Q546.8 388 538.2 360.9Q529.6 333.8 529.6 295.4V0H376.8V295.4Q376.8 355.2 361.4 385.6Q346 416 307 416Q282.8 416 266.5 402Q250.2 388 241.5 360.8Q232.8 333.6 232.8 295.4V0Z"/><circle cx="128.79" cy="104.00" r="15.0" fill="none" stroke="#2f343d" strokeWidth="10"/><circle cx="128.79" cy="104.00" r="15.0" fill="none" stroke="#f4f6f8" strokeWidth="10" strokeLinecap="round" strokeDasharray="65.97 94.25" transform="rotate(54 128.79 104.00)"/>
    </svg>
  );
}
