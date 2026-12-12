export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Space"], label: "Hold to talk in the tutor" },
  { keys: ["Enter"], label: "Next step, or confirm an answer" },
  { keys: ["Esc"], label: "Stop speech immediately" },
  { keys: ["←", "→"], label: "Previous or next step" },
  { keys: ["↑", "↓"], label: "Speech rate up or down" },
  { keys: ["R"], label: "Repeat the current step" },
  { keys: ["Q"], label: "Start the quick voice quiz" },
  { keys: ["L"], label: "Listen for a spoken answer" },
  { keys: ["S"], label: "Speak the lab result" },
  { keys: ["1", "2", "3", "4", "5", "6"], label: "Home, Tutor, Lab, Progress, Settings, Help" },
  { keys: ["Shift", "C"], label: "Audio-only curtain" },
  { keys: ["H"], label: "Hear this list spoken" },
];

/** The shortcut reference, shared by the Help page and Settings. */
export default function ShortcutList() {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {SHORTCUTS.map((shortcut) => (
        <div key={shortcut.label} className="flex flex-wrap items-baseline gap-2">
          <dt className="flex gap-1">
            {shortcut.keys.map((key) => (
              <span key={key} className="key">
                {key}
              </span>
            ))}
          </dt>
          <dd className="text-[1rem] text-paper">{shortcut.label}</dd>
        </div>
      ))}
    </dl>
  );
}
