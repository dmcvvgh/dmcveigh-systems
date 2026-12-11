// The app version shown at the bottom of every page.
//
// To bump it: add 1 to VERSION_STEP in every pull request that improves the app. Each step is
// 0.1, and after v1.9 comes v2.0 (so step 20 is v2.0, step 21 is v2.1, and so on).
export const VERSION_STEP = 12;

/** Turns a step number into a label: 11 -> "v1.1", 19 -> "v1.9", 20 -> "v2.0". */
export function versionLabel(step: number): string {
  return `v${Math.floor(step / 10)}.${step % 10}`;
}

export const APP_VERSION = versionLabel(VERSION_STEP);
