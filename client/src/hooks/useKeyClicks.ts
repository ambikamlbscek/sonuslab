import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { useSettings } from "@/lib/settings";

const FIELD_SELECTOR = "input, textarea, [contenteditable='true']";

/** Input types that never produce typed characters. */
const SILENT_TYPES = new Set([
  "range",
  "checkbox",
  "radio",
  "button",
  "submit",
  "reset",
  "file",
  "color",
  "image",
  "hidden",
]);

export type ClickKind = "char" | "space" | "backspace" | "enter" | "arrow";

/** Which click a key deserves, or null when it makes no typing sound. */
export function clickKindFor(key: string): ClickKind | null {
  if (key === " ") return "space";
  if (key === "Backspace" || key === "Delete") return "backspace";
  if (key === "Enter") return "enter";
  if (key.length === 1) return "char";
  if (
    key.startsWith("Arrow") ||
    key === "Home" ||
    key === "End" ||
    key === "PageUp" ||
    key === "PageDown"
  ) {
    return "arrow";
  }
  return null;
}

/**
 * Plays a soft click for every keystroke inside a text field.
 *
 * A blind student typing notes cannot see the caret move, and a screen reader
 * in "speak typed characters" mode is often too loud for the tutor's calm
 * pace. These clicks are the middle ground: instant proof that the field has
 * focus and the key registered, with different timbres for characters,
 * spaces, backspace, Enter and caret movement.
 */
export function useKeyClicks() {
  const { settings } = useSettings();
  const enabled = settings.keyClicks;

  useEffect(() => {
    if (!enabled) return;

    let lastClick = 0;

    const onKeyDown = (event: KeyboardEvent) => {
      // Shortcuts and OS chords are not typing; stay quiet for them.
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const field = target?.closest?.(FIELD_SELECTOR);
      if (!field) return;

      if (
        field instanceof HTMLInputElement &&
        (SILENT_TYPES.has(field.type) || field.readOnly || field.disabled)
      ) {
        return;
      }

      const now = performance.now();
      if (now - lastClick < 15) return;
      lastClick = now;

      const kind = clickKindFor(event.key);
      if (kind) audio.keyClick(kind);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
