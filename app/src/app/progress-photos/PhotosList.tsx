"use client";
// Your saved progress photos. Only on this device, and you can delete them (Later-AC4, AC5).
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { deleteProgressPhoto, useProgressPhotos } from "@/lib/useProgressPhotos";

export default function PhotosList() {
  const { loaded, photos } = useProgressPhotos();
  const [confirming, setConfirming] = useState<string | null>(null);
  if (!loaded) return <p className="p-4 text-sm text-muted">Loading...</p>;
  return (
    <main className="page space-y-3">
      <h1 className="h1">Progress photos</h1>
      <p className="text-sm text-muted">Only you can see these. They stay on this device until you delete them.</p>
      {photos.length === 0 && <p className="card text-sm">No progress photos yet.</p>}
      <ul className="space-y-3">
        {photos.map((p) => (
          <li key={p.id} className="rounded-3xl bg-card p-2">
            <img src={p.image} alt={`Progress photo from ${p.date}`} className="w-full rounded-2xl" />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span>{p.date}</span>
              {confirming === p.id ? (
                <span className="flex gap-2">
                  <button className="btn-secondary min-h-11 px-3" onClick={() => setConfirming(null)}>Keep</button>
                  <button className="btn-danger min-h-11 px-3" onClick={() => { deleteProgressPhoto(p.id); setConfirming(null); }}>Delete for good</button>
                </span>
              ) : (
                <button className="min-h-11 rounded-full px-3 font-semibold text-danger underline" onClick={() => setConfirming(p.id)}>Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Link href="/" className="btn-secondary">Back to Today</Link>
    </main>
  );
}
