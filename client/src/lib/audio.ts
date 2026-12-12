/**
 * SonusLab audio engine.
 *
 * A single lazily-created AudioContext drives every tone and earcon, so the
 * browser's autoplay rules only have to be satisfied once (on the first real
 * gesture). Nothing here touches the DOM.
 */

export type Earcon =
  | "listen"
  | "listenEnd"
  | "process"
  | "confirm"
  | "navigate"
  | "toggleOn"
  | "toggleOff"
  | "error"
  | "step"
  | "complete";

type ToneOptions = {
  frequency: number;
  duration?: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  /** Glide the pitch to this frequency across the tone. */
  glideTo?: number;
  attack?: number;
  release?: number;
};

const PENTATONIC = [
  261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
];

/** High, crisp note used for logic 1 / true / active. */
export const TRUE_FREQUENCY = 1174.66;
/** Soft, low note used for logic 0 / false / inactive. */
export const FALSE_FREQUENCY = 196.0;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private volume = 0.7;

  /** Must be called from a user gesture at least once. Safe to call repeatedly. */
  unlock(): AudioContext | null {
    const ctx = this.context();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume();
    }
    return ctx;
  }

  get ready(): boolean {
    return this.ctx !== null;
  }

  setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  private context(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  private tone(options: ToneOptions) {
    const ctx = this.context();
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume();

    const {
      frequency,
      duration = 0.18,
      type = "sine",
      gain = 0.14,
      delay = 0,
      glideTo,
      attack = 0.012,
      release,
    } = options;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (glideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo), start + duration);
    }

    const peak = Math.max(0.0001, gain);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(peak, start + Math.min(attack, duration / 2));
    env.gain.exponentialRampToValueAtTime(
      0.0001,
      start + duration + (release ?? 0),
    );

    osc.connect(env);
    env.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + (release ?? 0) + 0.05);
  }

  /** Logic 1: a crisp high double-note. */
  playTrue() {
    this.tone({ frequency: TRUE_FREQUENCY, duration: 0.1, type: "triangle", gain: 0.13 });
    this.tone({
      frequency: TRUE_FREQUENCY * 1.5,
      duration: 0.16,
      type: "triangle",
      gain: 0.11,
      delay: 0.11,
    });
  }

  /** Logic 0: one soft low note that settles. */
  playFalse() {
    this.tone({
      frequency: FALSE_FREQUENCY,
      duration: 0.3,
      type: "sine",
      gain: 0.16,
      attack: 0.03,
    });
    this.tone({
      frequency: FALSE_FREQUENCY / 2,
      duration: 0.32,
      type: "sine",
      gain: 0.07,
      attack: 0.05,
    });
  }

  /** Laptop-friendly stand-in for a vibration motor. */
  bassThump(strength = 1) {
    this.tone({
      frequency: 90,
      glideTo: 48,
      duration: 0.22,
      type: "sine",
      gain: 0.3 * strength,
      attack: 0.008,
    });
  }

  /** Musical pitch for a number: pentatonic, one note per unit, wrapped up an octave. */
  playValue(value: number, octaveShift = 0) {
    const index = Math.abs(Math.round(value)) % PENTATONIC.length;
    const frequency = PENTATONIC[index] * Math.pow(2, octaveShift);
    this.tone({ frequency, duration: 0.26, type: "triangle", gain: 0.14 });
  }

  playEarcon(name: Earcon) {
    switch (name) {
      case "listen":
        this.tone({ frequency: 523.25, duration: 0.09, type: "sine", gain: 0.1 });
        this.tone({ frequency: 783.99, duration: 0.12, type: "sine", gain: 0.09, delay: 0.08 });
        break;
      case "listenEnd":
        this.tone({ frequency: 783.99, duration: 0.08, type: "sine", gain: 0.08 });
        this.tone({ frequency: 523.25, duration: 0.12, type: "sine", gain: 0.08, delay: 0.07 });
        break;
      case "process":
        this.tone({ frequency: 392, duration: 0.1, type: "sine", gain: 0.06 });
        this.tone({ frequency: 440, duration: 0.1, type: "sine", gain: 0.06, delay: 0.1 });
        this.tone({ frequency: 494, duration: 0.12, type: "sine", gain: 0.06, delay: 0.2 });
        break;
      case "confirm":
        this.tone({ frequency: 659.25, duration: 0.1, type: "triangle", gain: 0.1 });
        this.tone({ frequency: 987.77, duration: 0.18, type: "triangle", gain: 0.08, delay: 0.09 });
        break;
      case "navigate":
        this.tone({ frequency: 880, duration: 0.05, type: "sine", gain: 0.05 });
        break;
      case "toggleOn":
        this.tone({ frequency: 587.33, duration: 0.07, type: "triangle", gain: 0.09 });
        break;
      case "toggleOff":
        this.tone({ frequency: 349.23, duration: 0.08, type: "triangle", gain: 0.08 });
        break;
      case "error":
        this.tone({ frequency: 233.08, duration: 0.12, type: "sine", gain: 0.11 });
        this.tone({ frequency: 207.65, duration: 0.16, type: "sine", gain: 0.11, delay: 0.13 });
        break;
      case "step":
        this.tone({ frequency: 1046.5, duration: 0.035, type: "sine", gain: 0.035 });
        break;
      case "complete":
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) =>
          this.tone({
            frequency,
            duration: 0.18,
            type: "triangle",
            gain: 0.09,
            delay: index * 0.11,
          }),
        );
        break;
    }
  }

  /**
   * A very short noise transient, the "tick" half of a keyboard click.
   * Filtered differently per key so the keys stay tellable apart by ear.
   */
  private tick(options: {
    gain: number;
    duration: number;
    highpass?: number;
    lowpass?: number;
    delay?: number;
  }) {
    const ctx = this.context();
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume();

    if (!this.noise) {
      const length = Math.ceil(ctx.sampleRate * 0.04);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noise = buffer;
    }

    const start = ctx.currentTime + (options.delay ?? 0);
    const source = ctx.createBufferSource();
    source.buffer = this.noise;

    const filter = ctx.createBiquadFilter();
    if (options.highpass) {
      filter.type = "highpass";
      filter.frequency.value = options.highpass;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = options.lowpass ?? 4000;
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0001, options.gain), start + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, start + options.duration);

    source.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    source.start(start);
    source.stop(start + options.duration + 0.01);
  }

  /**
   * Typing feedback. Quiet on purpose: it should feel like a keyboard under
   * the fingers, not like another narrator competing with the lesson.
   */
  keyClick(kind: "char" | "space" | "backspace" | "enter" | "arrow") {
    switch (kind) {
      case "char": {
        // A little pitch scatter so long typing does not become a drone.
        const jitter = 1650 + Math.random() * 350;
        this.tick({ gain: 0.035, duration: 0.014, highpass: 2200 });
        this.tone({ frequency: jitter, duration: 0.018, type: "sine", gain: 0.022, attack: 0.001 });
        break;
      }
      case "space":
        this.tick({ gain: 0.04, duration: 0.024, lowpass: 1400 });
        this.tone({ frequency: 262, duration: 0.03, type: "triangle", gain: 0.025, attack: 0.001 });
        break;
      case "backspace":
        this.tick({ gain: 0.04, duration: 0.022, lowpass: 2000 });
        this.tone({
          frequency: 520,
          glideTo: 360,
          duration: 0.05,
          type: "triangle",
          gain: 0.022,
          attack: 0.001,
        });
        break;
      case "enter":
        this.tone({ frequency: 659.25, duration: 0.04, type: "sine", gain: 0.04, attack: 0.001 });
        this.tone({
          frequency: 987.77,
          duration: 0.06,
          type: "sine",
          gain: 0.03,
          attack: 0.001,
          delay: 0.035,
        });
        break;
      case "arrow":
        this.tone({ frequency: 1244.5, duration: 0.018, type: "sine", gain: 0.02, attack: 0.001 });
        break;
    }
  }
}

export const audio = new AudioEngine();
