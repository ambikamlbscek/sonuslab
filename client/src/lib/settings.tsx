import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { audio } from "./audio";
import { applyFeedbackConfig } from "./feedback";

const STORAGE_KEY = "sonuslab.settings.v1";

export type NarrationEngine = "app" | "screenreader";

export type Settings = {
  /** Speech rate, 0.75 to 1.75. */
  rate: number;
  /** Silence between sentences, in milliseconds. 0 turns the pause off. */
  pauseMs: number;
  voiceURI: string | null;
  narration: NarrationEngine;
  earcons: boolean;
  haptics: boolean;
  /** Soft clicks while typing in a text box. */
  keyClicks: boolean;
  handsFree: boolean;
  volume: number;
  curtain: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  rate: 1,
  pauseMs: 2000,
  voiceURI: null,
  narration: "app",
  earcons: true,
  haptics: true,
  keyClicks: true,
  handsFree: false,
  volume: 0.7,
  curtain: false,
};

function clampRate(value: number) {
  return Math.min(1.75, Math.max(0.75, Math.round(value * 4) / 4));
}

function load(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      // The curtain is a moment-to-moment choice, never restored on load.
      curtain: false,
      rate: clampRate(typeof parsed.rate === "number" ? parsed.rate : DEFAULT_SETTINGS.rate),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

type SettingsContextValue = {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  setRate: (rate: number) => void;
  reset: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      if (typeof next.rate === "number") next.rate = clampRate(next.rate);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const setRate = useCallback(
    (rate: number) => {
      update({ rate });
    },
    [update],
  );

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    audio.setVolume(settings.volume);
    applyFeedbackConfig({ earcons: settings.earcons, haptics: settings.haptics });
  }, [settings.volume, settings.earcons, settings.haptics]);

  const value = useMemo(
    () => ({ settings, update, setRate, reset }),
    [settings, update, setRate, reset],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
