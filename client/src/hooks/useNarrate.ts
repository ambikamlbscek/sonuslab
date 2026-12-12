import { useCallback } from "react";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useAnnouncer } from "@/components/announcer";

/**
 * Speak a line the way the student chose: the built-in voice, or their own
 * screen reader through the assertive live region.
 */
export function useNarrate() {
  const { settings } = useSettings();
  const { announce } = useAnnouncer();

  return useCallback(
    (text: string, options: { assertive?: boolean } = {}) => {
      announce(text, { assertive: options.assertive ?? true });
      if (settings.narration === "app" && speech.supported) {
        void speech.speak(text, {
          rate: settings.rate,
          pauseMs: 0,
          voiceURI: settings.voiceURI,
        });
      }
    },
    [settings.narration, settings.rate, settings.voiceURI, announce],
  );
}
