import { normaliseCommand } from "./recognition";

export type Gate = "AND" | "OR" | "XOR" | "NAND";

export type Command =
  | { type: "next" }
  | { type: "prev" }
  | { type: "repeat" }
  | { type: "stop" }
  | { type: "quiz" }
  | { type: "rate"; delta: number }
  | { type: "curtain" }
  | { type: "help" }
  | { type: "navigate"; to: "/" | "/tutor" | "/lab" | "/progress" | "/settings" }
  | { type: "gate"; gate: Gate }
  | { type: "toggle"; input: "a" | "b" }
  | { type: "yes" }
  | { type: "no" }
  | { type: "sort-step" }
  | { type: "sort-undo" }
  | { type: "sort-shuffle" }
  | { type: "sort-read" };

function includesAny(text: string, phrases: string[]): boolean {
  return phrases.some((phrase) => text === phrase || text.includes(phrase));
}

/**
 * Turn a transcript into a command. Returns null when the student said
 * something that is not a command (their answer, for example).
 */
export function parseCommand(raw: string): Command | null {
  const text = normaliseCommand(raw);
  if (!text) return null;

  if (includesAny(text, ["stop", "quiet", "silence", "shut up", "pause"])) return { type: "stop" };
  if (includesAny(text, ["repeat", "again", "say that again", "read it again", "one more time"]))
    return { type: "repeat" };
  if (includesAny(text, ["go back", "back", "previous", "last step"])) return { type: "prev" };
  if (includesAny(text, ["next", "continue", "go on", "forward", "move on"])) return { type: "next" };

  if (includesAny(text, ["faster", "speed up", "quicker"])) return { type: "rate", delta: 0.25 };
  if (includesAny(text, ["slower", "slow down"])) return { type: "rate", delta: -0.25 };

  if (includesAny(text, ["quiz", "test me", "ask me", "question time"])) return { type: "quiz" };
  if (includesAny(text, ["curtain", "hide the screen", "screen off", "audio only"]))
    return { type: "curtain" };
  if (includesAny(text, ["help", "what can i say", "commands"])) return { type: "help" };

  if (includesAny(text, ["go home", "home screen", "main menu", "menu"])) return { type: "navigate", to: "/" };
  if (includesAny(text, ["tutor", "lesson", "teach me", "tutorial"])) return { type: "navigate", to: "/tutor" };
  if (includesAny(text, ["lab", "practice", "experiment"])) return { type: "navigate", to: "/lab" };
  if (includesAny(text, ["progress", "how am i doing", "my results"]))
    return { type: "navigate", to: "/progress" };
  if (includesAny(text, ["settings", "preferences", "options"])) return { type: "navigate", to: "/settings" };

  if (includesAny(text, ["nand", "n a n d"])) return { type: "gate", gate: "NAND" };
  if (includesAny(text, ["xor", "exclusive or", "x or"])) return { type: "gate", gate: "XOR" };
  if (includesAny(text, ["and gate", "choose and", "select and"])) return { type: "gate", gate: "AND" };
  if (includesAny(text, ["or gate", "choose or", "select or"])) return { type: "gate", gate: "OR" };

  if (includesAny(text, ["input a", "a is", "set a", "toggle a"])) return { type: "toggle", input: "a" };
  if (includesAny(text, ["input b", "b is", "set b", "toggle b"])) return { type: "toggle", input: "b" };

  if (includesAny(text, ["yes", "correct", "swap them", "swap"])) return { type: "yes" };
  if (includesAny(text, ["no", "do not swap", "don't swap", "leave it"])) return { type: "no" };

  if (includesAny(text, ["sort step", "next comparison", "compare"])) return { type: "sort-step" };
  if (includesAny(text, ["undo", "take that back"])) return { type: "sort-undo" };
  if (includesAny(text, ["shuffle", "new array", "reset", "start over"]))
    return { type: "sort-shuffle" };
  if (includesAny(text, ["read the array", "read array", "where are we", "what is the array"]))
    return { type: "sort-read" };

  if (includesAny(text, ["true", "one", "high", "on"])) return { type: "yes" };
  if (includesAny(text, ["false", "zero", "low", "off"])) return { type: "no" };

  return null;
}

export const HELP_TEXT =
  "You can say: next, back, repeat, stop, quiz, faster, slower, home, tutor, lab, progress, settings, curtain, or help. In the lab you can also say and, or, xor, nand, input A, input B, true, false, swap, undo or shuffle.";
