"use client";
// Loads data from Supabase when a screen opens, and again whenever something saves.
import { useEffect, useState } from "react";

export function useRemote<T>(load: () => Promise<T>, changedEvent: string, empty: T) {
  const [state, setState] = useState<{ loaded: boolean; error: boolean; data: T }>({ loaded: false, error: false, data: empty });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => { if (!cancelled) setState({ loaded: true, error: false, data }); })
      .catch(() => { if (!cancelled) setState({ loaded: true, error: true, data: empty }); });
    return () => { cancelled = true; };
  }, [load, empty, tick]);

  useEffect(() => {
    const again = () => setTick((t) => t + 1);
    window.addEventListener(changedEvent, again);
    return () => window.removeEventListener(changedEvent, again);
  }, [changedEvent]);

  return state;
}

/** Runs a save and tells screens to reload. Returns false if saving failed. */
export async function saveThenRefresh(save: () => Promise<void>, changedEvent: string): Promise<boolean> {
  try {
    await save();
    window.dispatchEvent(new Event(changedEvent));
    return true;
  } catch {
    return false;
  }
}
