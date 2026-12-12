import { audio } from "./audio";

/**
 * Haptics with a graceful audio fallback. Vibration is only available on some
 * phones and tablets, so every pulse has a Web Audio bass-thump twin when the
 * hardware is missing (or when the user has muted haptics).
 */

export const TRUE_PATTERN: number | number[] = [100, 50, 100];
export const FALSE_PATTERN: number | number[] = [120];
export const SWAP_PATTERN: number | number[] = [60, 40, 60];
export const STEP_PATTERN: number | number[] = [30];

let hapticsEnabled = true;

export function supportsVibration(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export function setHapticsEnabled(enabled: boolean) {
  hapticsEnabled = enabled;
}

function fire(pattern: number | number[], fallbackStrength = 1) {
  const canVibrate = hapticsEnabled && supportsVibration();
  if (canVibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      audio.bassThump(fallbackStrength);
    }
    return;
  }
  // No vibration hardware, or haptics muted: keep the feedback audible.
  audio.bassThump(fallbackStrength);
}

export const haptics = {
  /** Logic 1: double pulse, or two thumps. */
  true() {
    fire(TRUE_PATTERN, 1);
  },
  /** Logic 0: single gentle pulse, or one soft thump. */
  false() {
    fire(FALSE_PATTERN, 0.6);
  },
  swap() {
    fire(SWAP_PATTERN, 0.8);
  },
  step() {
    fire(STEP_PATTERN, 0.4);
  },
};
