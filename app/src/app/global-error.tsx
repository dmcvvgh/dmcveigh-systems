"use client";
// Last resort: shown if the page frame itself (the layout) crashes. It has to bring its own
// <html> and <body>, so it uses plain inline styles instead of the theme.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0b0d10", color: "#f4f6f8", fontFamily: "system-ui, sans-serif", display: "grid", minHeight: "100vh", placeItems: "center", padding: 24 }}>
        <div style={{ maxWidth: 360 }}>
          <p style={{ fontSize: 64, fontWeight: 800, margin: 0, color: "#c6f432" }}>500</p>
          <h1 style={{ fontSize: 24, margin: "8px 0" }}>Macro hit a problem</h1>
          <p style={{ color: "#9aa4b2" }}>Your data is safe. Reload to try again.</p>
          {error.digest && <p style={{ fontFamily: "monospace", fontSize: 12, color: "#9aa4b2" }}>Error code: {error.digest}</p>}
          <button type="button" onClick={() => reset()} style={{ marginTop: 12, padding: "12px 20px", borderRadius: 999, border: 0, background: "#c6f432", color: "#0b0d10", fontWeight: 700 }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
