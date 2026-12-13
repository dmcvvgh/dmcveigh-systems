// One look for every "something is not normal" screen: 404, errors, loading. Uses the theme tokens
// so it matches light/dark and the accent colour.
import type { ReactNode } from "react";

export default function StatusScreen({ code, title, children, actions }: { code: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <main className="page flex min-h-[70vh] flex-col justify-center space-y-4">
      <p className="rise font-mono text-7xl font-extrabold tracking-tight text-accent-fg" aria-hidden="true">{code}</p>
      <h1 className="h1 rise" style={{ "--i": 1 } as React.CSSProperties}>{title}</h1>
      {children && <div className="rise space-y-2 text-sm text-muted" style={{ "--i": 2 } as React.CSSProperties}>{children}</div>}
      {actions && <div className="rise grid grid-cols-2 gap-2 pt-2" style={{ "--i": 3 } as React.CSSProperties}>{actions}</div>}
    </main>
  );
}
