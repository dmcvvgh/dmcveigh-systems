// Shown while a page is loading. Pulsing placeholder cards in the app's own look.
export default function Loading() {
  return (
    <main className="page space-y-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="h-9 w-40 animate-pulse rounded-2xl bg-card2" />
      <div className="h-48 animate-pulse rounded-3xl bg-card" />
      <div className="h-24 animate-pulse rounded-3xl bg-card" />
      <div className="h-24 animate-pulse rounded-3xl bg-card" />
    </main>
  );
}
