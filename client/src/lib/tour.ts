/**
 * The first-run tour. Short, spoken, skippable — five stops that answer the
 * questions a new student actually has: what is this, what do I press, and
 * where do I start.
 */

export type TourStep = {
  title: string;
  /** What the sighted helper reads on screen. */
  body: string;
  /** What the student hears. */
  spoken: string;
};

export const TOUR: TourStep[] = [
  {
    title: "Welcome",
    body: "A one-minute walk through the two modules, the keys, and the audio-only curtain. Stop whenever you like.",
    spoken:
      "Welcome to SonusLab. This is a one minute tour. Press Enter or the Next button to keep going, and Escape stops the voice at any time.",
  },
  {
    title: "The voice tutor",
    body: "Type a topic, or hold Space and say it. SonusLab turns it into four or five short steps and reads one at a time.",
    spoken:
      "In the voice tutor, type a topic or hold space and speak it. SonusLab turns it into four or five short steps, and reads exactly one. Press Enter when you are ready for the next step, and Q when you want a quick quiz.",
  },
  {
    title: "The audio-haptic lab",
    body: "Practice logic gates and bubble sort by ear. High crisp tone for one, soft low tone for zero, a pulse you can feel on a phone.",
    spoken:
      "The lab is for practice. Choose a gate with the left and right arrows, and change the inputs with up and down. A high crisp tone means one. A soft low tone means zero. Bubble sort plays each number as a note and buzzes when two numbers swap.",
  },
  {
    title: "Stay comfortable",
    body: "Shift+C hides everything for audio-only study. H speaks the shortcut list. Progress saves on this device as you go.",
    spoken:
      "If the screen is too much, press shift C to hide everything and study by ear alone. Press H anywhere to hear the shortcuts again. Your progress is saved on this device as you go.",
  },
  {
    title: "You're ready",
    body: "Start with a ready-made lesson, or bring your own notes. Nothing to set up, no account.",
    spoken:
      "That is the whole tour. Start with a ready made lesson like bubble sort, or type in whatever you are studying this week. Press Enter to finish.",
  },
];

const WELCOME_KEY = "sonuslab.welcomed.v1";

export function hasSeenWelcome(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(WELCOME_KEY) === "yes";
  } catch {
    return true;
  }
}

export function markWelcomed() {
  try {
    window.localStorage.setItem(WELCOME_KEY, "yes");
  } catch {
    /* ignore */
  }
}
