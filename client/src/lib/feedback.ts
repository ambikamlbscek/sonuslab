import { audio, type Earcon } from "./audio";
import { haptics, setHapticsEnabled } from "./haptics";

/**
 * The single place where semantic events become sound. Keeping it central means
 * "true" sounds identical in the tutor, the gate lab and the sort lab.
 */

type FeedbackConfig = {
  earcons: boolean;
  haptics: boolean;
};

const config: FeedbackConfig = { earcons: true, haptics: true };

export function applyFeedbackConfig(next: Partial<FeedbackConfig>) {
  Object.assign(config, next);
  setHapticsEnabled(config.haptics);
}

export function earcon(name: Earcon) {
  if (!config.earcons) return;
  audio.playEarcon(name);
}

/** Logic 1 / true / active: crisp high tone plus a double pulse. */
export function signalTrue() {
  audio.playTrue();
  haptics.true();
}

/** Logic 0 / false / inactive: soft low tone plus a single gentle pulse. */
export function signalFalse() {
  audio.playFalse();
  haptics.false();
}

export function signalValue(value: number) {
  audio.playValue(value);
  haptics.step();
}

export function signalSwap() {
  haptics.swap();
}
