"use client";
// Shown when a page crashes while it is running. `reset` tries to draw the page again.
import Link from "next/link";
import { useEffect } from "react";
import StatusScreen from "@/components/StatusScreen";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="500"
      title="Something went wrong"
      actions={
        <>
          <button type="button" className="btn-primary" onClick={() => reset()}>Try again</button>
          <Link href="/" className="btn-secondary">Back to Today</Link>
        </>
      }
    >
      <p>Your saved meals and workouts are safe. Try again, and if it keeps happening, reload the app.</p>
      {error.digest && <p className="font-mono text-xs">Error code: {error.digest}</p>}
    </StatusScreen>
  );
}
