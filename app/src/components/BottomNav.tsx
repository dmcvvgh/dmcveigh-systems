"use client";
// The bottom tab bar: the four places you go most. Replaces the text links at the bottom of Today.
import Link from "next/link";
import { usePathname } from "next/navigation";

const icon = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const TABS = [
  { href: "/", label: "Today", match: (p: string) => p === "/", icon: <svg {...icon}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg> },
  { href: "/workouts", label: "Workouts", match: (p: string) => p.startsWith("/workouts") || p.startsWith("/log-workout"), icon: <svg {...icon}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></svg> },
  { href: "/meals", label: "Meals", match: (p: string) => p.startsWith("/meals"), icon: <svg {...icon}><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M9 3v6" /><path d="M17 3c-2 2-2 6 0 8v10" /></svg> },
  { href: "/progress", label: "Progress", match: (p: string) => p.startsWith("/progress"), icon: <svg {...icon}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg> },
  { href: "/setup", label: "Plan", match: (p: string) => p.startsWith("/setup"), icon: <svg {...icon}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></svg> },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto flex max-w-md">
        {TABS.map((t) => {
          const on = t.match(path);
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} aria-current={on ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-bold ${on ? "text-accent-fg" : "text-muted"}`}>
                <span className={`grid h-8 w-12 place-items-center rounded-full ${on ? "bg-accent text-accent-ink" : ""}`}>{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
