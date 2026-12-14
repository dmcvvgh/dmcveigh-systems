"use client";
// A number that counts up to its value when it first appears (or when it changes). With Motion off,
// or when the phone asks for less motion, it just shows the number.
import { useEffect, useState } from "react";

const motionOk = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.motion !== "off" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CountUp({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState<number | null>(() => (motionOk() ? 0 : null)); // null = show the real value

  useEffect(() => {
    if (!motionOk()) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 800);
      if (t < 1) {
        setShown(value * (1 - (1 - t) ** 3));
        raf = requestAnimationFrame(tick);
      } else setShown(null);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className={className}>{Math.round(shown ?? value).toLocaleString("en-US")}</span>;
}
