"use client";
// Add a meal from a photo. S1-AC1 (estimate), AC2 (confirm or edit), AC3 (not a meal), AC4 (save),
// AC6 (bad file), AC7 (could not read), AC8 (Cancel). The photo is NOT saved for meals.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { estimateMeal } from "@/lib/estimate";
import { downscaleToDataUrl } from "@/lib/image";
import { dayKey, nowForInput } from "@/lib/meals";
import { combineRows, PORTION_OPTIONS, scaleRows, type Row } from "@/lib/mealRows";
import MealReview from "@/components/MealReview";
import { checkPhotoFile } from "@/lib/photo";
import { addMeal } from "@/lib/useMeals";
import { addProgressPhoto } from "@/lib/useProgressPhotos";

type Stage =
  | { name: "choose" }
  | { name: "reading" }
  | { name: "review"; isSample: boolean }
  | { name: "not-food" }
  | { name: "failed"; message: string; detail?: string };

const FAILED_MESSAGES: Record<string, string> = {
  "no-key": "Photo recognition is not set up yet (the server has no API key).",
  "api-failed": "We couldn't reach the recognition service. It may be busy or your connection dropped.",
  "bad-reply": "We got an answer we couldn't read.",
  "bad-input": "That photo couldn't be used. Try a JPG or PNG under 10 MB.",
  network: "We couldn't reach the server. Check your connection.",
  "bad-image": "That photo couldn't be opened.",
};
const DEFAULT_FAILED = "Could not read this photo.";

const primary = "btn-primary flex-1";
const secondary = "btn-secondary flex-1";

export default function PhotoFlow() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ name: "choose" });
  const [fileError, setFileError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [portions, setPortions] = useState(1);
  const requestRef = useRef(0); // lets "Retake" ignore an answer that arrives after the photo was cleared
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [eatenAt, setEatenAt] = useState<string | null>(null);
  const defaultTime = useSyncExternalStore(() => () => {}, nowForInput, () => "");
  const urlRef = useRef<string | null>(null);

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  function reset() {
    requestRef.current += 1;
    setPortions(1);
    setRows([]);
    setStage({ name: "choose" });
    setFile(null);
    setFileError(null);
    setFormError(null);
    setRowErrors({});
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setPreview(null);
  }

  async function onChoose(e: React.ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;
    const problem = checkPhotoFile(chosen); // S1-AC6: nothing is processed if the file is bad
    if (problem) {
      setFileError(problem);
      return;
    }
    setFileError(null);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(chosen);
    setPreview(urlRef.current);
    setFile(chosen);
    setStage({ name: "reading" });
    const myRequest = ++requestRef.current;
    let result;
    try {
      result = await estimateMeal(chosen);
    } catch {
      result = { kind: "error" as const, code: "network" };
    }
    if (myRequest !== requestRef.current) return; // the photo was cleared while we were reading it
    if (result.kind === "meal") {
      setPortions(1);
      setRows(result.foods.map((f) => ({ name: f.name, calories: String(f.calories), protein: String(f.protein), fats: String(f.fats), carbs: String(f.carbs) })));
      setStage({ name: "review", isSample: result.isSample });
    } else if (result.kind === "not-food") setStage({ name: "not-food" });
    else setStage({ name: "failed", message: FAILED_MESSAGES[result.code ?? ""] ?? DEFAULT_FAILED, detail: [result.code, result.detail].filter(Boolean).join(": ") });
  }

  function changePortions(next: number) {
    setRows((r) => scaleRows(r, next / portions)); // keeps any edits the user already made
    setPortions(next);
  }

  const timeValue = eatenAt ?? defaultTime;
  async function confirm() {
    const r = combineRows(rows, timeValue);
    if (!r.ok) {
      setRowErrors(r.rowErrors);
      setFormError(r.formError);
      return;
    }
    setRowErrors({});
    if (await addMeal({ ...r.meal, source: "photo" })) router.push("/"); // S1-AC4
    else setFormError("Could not save. Check your connection and try again.");
  }

  async function saveProgressPhoto() {
    if (!file) return;
    try {
      const image = await downscaleToDataUrl(file);
      if (addProgressPhoto({ date: dayKey(new Date()), image })) router.push("/progress-photos");
      else setFormError("Could not save that photo. Storage on this device may be full.");
    } catch {
      setFormError("Could not save that photo.");
    }
  }

  return (
    <div className="page space-y-4">
      <h1 className="h1">Add a meal from a photo</h1>

      {stage.name === "choose" && (
        <section className="space-y-3">
          <p className="text-sm text-muted">Your meal photo is not saved. We look at it once to guess what is on your plate, then you check the numbers.</p>
          {fileError && <p role="alert" className="alert">{fileError}</p>}
          <label className="grid h-48 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-accent bg-accent-soft text-center">
            <span className="text-base font-semibold">Take or choose a photo<br /><small className="font-normal text-muted">JPG or PNG, under 10 MB</small></span>
            <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={onChoose} aria-label="Choose a meal photo" />
          </label>
          <div className="flex gap-2">
            <Link href="/" className={secondary}>Cancel</Link>
            <Link href="/add-meal" className={secondary}>Add by hand</Link>
          </div>
        </section>
      )}

      {preview && stage.name !== "choose" && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Your meal" className="h-44 w-full rounded-3xl object-cover" />
          <button type="button" onClick={reset} className="absolute right-2 top-2 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-white">
            Clear photo
          </button>
        </div>
      )}

      {stage.name === "reading" && <p role="status" className="text-sm text-muted">Reading your photo...</p>}

      {stage.name === "review" && (
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold">Is this right?</h2>
          <p className="rounded-2xl bg-warn-soft p-3 text-sm font-medium text-warn">
            {stage.isSample ? "Sample estimate, not real recognition. Please check and fix it." : "Estimated from your photo. Portions are a guess, so please check and fix anything that looks off."}
          </p>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-card p-3 text-sm font-medium">
            <span>Portions<br /><small className="font-normal text-muted">Numbers below are for this many portions</small></span>
            <select className="field !w-24" value={portions} onChange={(e) => changePortions(Number(e.target.value))} aria-label="Number of portions">
              {PORTION_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <MealReview
            rows={rows}
            onRowsChange={setRows}
            rowErrors={rowErrors}
            timeValue={timeValue}
            onTimeChange={setEatenAt}
            formError={formError}
            onConfirm={confirm}
          />
        </section>
      )}

      {stage.name === "not-food" && (
        <section className="space-y-3">
          <p className="text-base font-medium">Uh oh! I can&apos;t recognize your meal! Would you like me to add it to your progress photos?</p>
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
          <div className="flex gap-2">
            <button type="button" className={secondary} onClick={() => router.push("/")}>Discard</button>
            <button type="button" className={primary} onClick={saveProgressPhoto}>Add to progress photos</button>
          </div>
        </section>
      )}

      {stage.name === "failed" && (
        <section className="space-y-3">
          <p role="alert" className="text-base font-medium">{stage.message}</p>
          {stage.detail && <p className="break-words text-xs text-muted">Details: {stage.detail}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={reset}>Try again</button>
            <Link href="/add-meal" className={primary}>Enter by hand</Link>
            <Link href="/" className={secondary}>Cancel</Link>
          </div>
        </section>
      )}
    </div>
  );
}
