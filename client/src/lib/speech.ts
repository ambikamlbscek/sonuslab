import { splitSentences } from "./content";

/**
 * One narrator for the whole app.
 *
 * Speech is delivered one sentence at a time so that (a) very long utterances
 * do not get truncated by Chrome's synthesiser, (b) the comprehension pause can
 * sit between sentences, and (c) Esc can stop within a sentence instead of
 * waiting for a whole paragraph.
 */

export type SpeakOptions = {
  rate?: number;
  pauseMs?: number;
  lang?: string;
  voiceURI?: string | null;
  /** Called as each sentence starts, useful for karaoke-style status text. */
  onSentence?: (sentence: string, index: number, total: number) => void;
  /** Called once the whole text finished, was cancelled, or failed. */
  onDone?: (completed: boolean) => void;
};

const MAX_WAIT_PER_SENTENCE_MS = 20000;

class SpeechEngine {
  private token = 0;
  private listeners = new Set<() => void>();
  private speaking = false;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;

  constructor() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => {
      this.voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
      if (this.voices.length > 0) this.voicesLoaded = true;
    };
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
  }

  get supported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  get isSpeaking(): boolean {
    return this.speaking;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.speaking;

  getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  get voicesReady(): boolean {
    return this.voicesLoaded;
  }

  private setSpeaking(value: boolean) {
    if (this.speaking === value) return;
    this.speaking = value;
    this.listeners.forEach((listener) => listener());
  }

  /** Stop immediately. Always safe to call. */
  cancel() {
    this.token += 1;
    if (this.supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    this.setSpeaking(false);
  }

  /**
   * Speak text sentence by sentence. Resolves when finished or cancelled.
   * Resolves `false` when the narration was interrupted.
   */
  async speak(text: string, options: SpeakOptions = {}): Promise<boolean> {
    const {
      rate = 1,
      pauseMs = 2000,
      lang = "en-US",
      voiceURI = null,
      onSentence,
      onDone,
    } = options;

    this.cancel();
    if (!this.supported) {
      onDone?.(false);
      return false;
    }

    const token = this.token;
    const sentences = splitSentences(text);
    if (sentences.length === 0) {
      onDone?.(false);
      return false;
    }

    const voice = voiceURI ? this.voices.find((v) => v.voiceURI === voiceURI) ?? null : null;

    this.setSpeaking(true);
    let completed = true;

    for (let index = 0; index < sentences.length; index += 1) {
      if (token !== this.token) {
        completed = false;
        break;
      }
      const sentence = sentences[index];
      onSentence?.(sentence, index, sentences.length);
      const ok = await this.speakSentence(sentence, { rate, lang, voice, token });
      if (!ok) {
        completed = false;
        break;
      }
      const isLast = index === sentences.length - 1;
      if (!isLast && pauseMs > 0) {
        await delay(pauseMs);
      }
    }

    if (token === this.token) {
      this.setSpeaking(false);
    }
    onDone?.(completed);
    return completed;
  }

  private speakSentence(
    sentence: string,
    { rate, lang, voice, token }: { rate: number; lang: string; voice: SpeechSynthesisVoice | null; token: number },
  ): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(watchdog);
        resolve(ok);
      };

      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.lang = lang;
      if (voice) utterance.voice = voice;

      utterance.onend = () => finish(token === this.token);
      utterance.onerror = (event) => {
        // "interrupted" / "canceled" are expected when the user presses Esc.
        const error = (event as SpeechSynthesisErrorEvent).error;
        finish(false || error === "interrupted" ? false : false);
      };

      const words = sentence.split(/\s+/).length;
      const estimate = Math.max(2500, (words / Math.max(0.75, rate)) * 420);
      const watchdog = window.setTimeout(
        () => finish(token === this.token && window.speechSynthesis.speaking),
        Math.min(MAX_WAIT_PER_SENTENCE_MS, estimate + 4000),
      );

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        finish(false);
      }
    });
  }
}

function delay(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

export const speech = new SpeechEngine();
