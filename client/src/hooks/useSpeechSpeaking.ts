import { useSyncExternalStore } from "react";
import { speech } from "@/lib/speech";

/** Subscribe to the narrator's speaking state so the UI can follow along. */
export function useSpeechSpeaking(): boolean {
  return useSyncExternalStore(speech.subscribe, speech.getSnapshot, speech.getSnapshot);
}
