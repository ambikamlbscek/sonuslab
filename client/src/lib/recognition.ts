/**
 * Thin, forgiving wrapper around the Web Speech recognition API.
 *
 * Chrome/Edge expose it as `webkitSpeechRecognition`; Firefox ships it only in
 * recent versions and Safari varies, so every entry point checks support first
 * and callers always keep a typed fallback.
 */

type RecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  resultIndex: number;
};

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onspeechend: (() => void) | null;
};

type RecognitionCtor = new () => RecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return getCtor() !== null;
}

export function describeRecognitionError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked. Allow it in your browser's site settings, or type instead.";
    case "no-speech":
      return "I didn't catch any speech. Try again, a little closer to the microphone.";
    case "audio-capture":
      return "No microphone was found on this device. You can still type.";
    case "network":
      return "Speech recognition needs a network connection right now.";
    case "aborted":
      return "Listening stopped.";
    default:
      return "The microphone had a problem. You can type instead.";
  }
}

export type MicHandlers = {
  onInterim?: (text: string) => void;
  onFinal?: (text: string) => void;
  onError?: (message: string) => void;
  onStart?: () => void;
  onStop?: () => void;
};

export class Mic {
  private recognition: RecognitionLike | null = null;
  private handlers: MicHandlers = {};
  private active = false;
  private wantActive = false;
  private restartTimer: number | null = null;
  private continuous = false;

  get supported(): boolean {
    return recognitionSupported();
  }

  get listening(): boolean {
    return this.active;
  }

  setHandlers(handlers: MicHandlers) {
    this.handlers = handlers;
  }

  private build(): RecognitionLike | null {
    const Ctor = getCtor();
    if (!Ctor) return null;
    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = this.continuous;

    recognition.onstart = () => {
      this.active = true;
      this.handlers.onStart?.();
    };

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) {
          const finalText = transcript.trim();
          if (finalText) this.handlers.onFinal?.(finalText);
        } else {
          interim += transcript;
        }
      }
      if (interim.trim()) this.handlers.onInterim?.(interim.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      if (event.error === "no-speech" && this.wantActive) return;
      this.handlers.onError?.(describeRecognitionError(event.error));
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        this.wantActive = false;
      }
    };

    recognition.onend = () => {
      this.active = false;
      if (this.wantActive) {
        // Chrome ends continuous sessions after a pause; quietly reopen it.
        this.restartTimer = window.setTimeout(() => {
          if (this.wantActive) this.launch();
        }, 350);
      } else {
        this.handlers.onStop?.();
      }
    };

    return recognition;
  }

  private launch() {
    if (!this.recognition) this.recognition = this.build();
    if (!this.recognition) return;
    try {
      this.recognition.start();
    } catch {
      /* start() while already running: ignore */
    }
  }

  start({ continuous = false }: { continuous?: boolean } = {}) {
    if (!this.supported) {
      this.handlers.onError?.(
        "This browser has no speech recognition. Chrome, Edge and recent Safari work best. You can type instead.",
      );
      return false;
    }
    this.continuous = continuous;
    this.wantActive = true;
    if (this.recognition) {
      this.recognition.continuous = continuous;
      this.recognition.abort();
      this.recognition = null;
    }
    this.launch();
    return true;
  }

  stop() {
    this.wantActive = false;
    if (this.restartTimer) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    try {
      this.recognition?.stop();
    } catch {
      /* ignore */
    }
  }

  abort() {
    this.wantActive = false;
    if (this.restartTimer) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    try {
      this.recognition?.abort();
    } catch {
      /* ignore */
    }
    this.active = false;
  }
}

/** Normalise a transcript for command matching. */
export function normaliseCommand(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
