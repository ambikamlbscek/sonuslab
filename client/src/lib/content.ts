/**
 * The content engine: turns a spoken topic or pasted lecture notes into 4–5
 * short spoken micro-steps, and turns those steps into quick voice-quiz
 * questions. Everything is deterministic and runs in the browser.
 */

import { findCuratedTopic } from "./topics";

export type MicroStep = {
  id: string;
  index: number;
  label: string;
  title: string;
  sentences: string[];
  text: string;
  keyTerms: string[];
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  keywords: string[];
  hint: string;
  modelAnswer: string;
};

export type Lesson = {
  id: string;
  topic: string;
  source: "library" | "notes" | "scaffold";
  /** The original topic or notes, kept so a saved lesson can be rebuilt. */
  input: string;
  steps: MicroStep[];
  quiz: QuizQuestion[];
  createdAt: number;
};

const ABBREVIATIONS = new Set([
  "e.g",
  "i.e",
  "fig",
  "figs",
  "eq",
  "eqs",
  "vs",
  "dr",
  "mr",
  "mrs",
  "ms",
  "prof",
  "no",
  "nos",
  "approx",
  "dept",
  "est",
  "al",
  "etc",
  "cf",
  "resp",
  "min",
  "max",
  "sec",
  "vol",
  "ch",
  "pp",
  "p",
  "ref",
  "refs",
  "st",
  "jr",
  "sr",
]);

const STOPWORDS = new Set([
  "the","a","an","and","or","but","if","then","than","that","this","these","those","is","are",
  "was","were","be","been","being","it","its","as","at","by","for","from","in","into","of","on",
  "onto","to","with","without","within","about","above","after","again","against","all","also",
  "any","because","before","between","both","can","could","did","do","does","doing","down","during",
  "each","few","further","had","has","have","having","he","her","here","hers","him","his","how",
  "however","i","just","let","me","more","most","my","no","nor","not","now","off","once","only",
  "other","our","out","over","own","same","she","should","so","some","such","their","them","they",
  "there","therefore","through","too","under","until","up","very","we","what","when","where","which",
  "while","who","whom","why","will","with","would","you","your","using","use","used","one","two",
  "three","first","second","third","next","then","step","value","values","example","called","means",
  "number","numbers","thing","things","way","make","makes","made","get","gets","got","see","seen",
  "like","need","needs","want","know","well","much","many","every","both","either","may","might",
  "must","shall","own","says","said","show","shows","shown","consider","given","case","cases",
]);

type Replacement = string | ((substring: string, ...args: string[]) => string);

/** Ordered symbol replacements; longest/most specific patterns run first. */
const SYMBOL_RULES: Array<[RegExp, Replacement]> = [
  [/<>\s*/g, " is not equal to "],
  [/!==?/g, " is not equal to "],
  [/===?/g, " equals "],
  [/<=/g, " is less than or equal to "],
  [/>=/g, " is greater than or equal to "],
  [/=>/g, " implies "],
  [/->/g, " leads to "],
  [/<-/g, " comes from "],
  [/&&/g, " and "],
  [/\|\|/g, " or "],
  [/\*\*/g, " to the power of "],
  [/\+-/g, " plus or minus "],
  [/±/g, " plus or minus "],
  [/≠/g, " is not equal to "],
  [/≈/g, " is approximately equal to "],
  [/≡/g, " is identical to "],
  [/≤/g, " is less than or equal to "],
  [/≥/g, " is greater than or equal to "],
  [/→|⇒|⟶/g, " implies "],
  [/←|⇐/g, " is implied by "],
  [/↔|⇔/g, " if and only if "],
  [/∧|⋀/g, " and "],
  [/∨|⋁/g, " or "],
  [/⊕|⊻/g, " exclusive or "],
  [/¬|~(?=\s*[A-Za-z])/g, " not "],
  [/∑/g, " the sum of "],
  [/∏/g, " the product of "],
  [/∫/g, " the integral of "],
  [/√/g, " the square root of "],
  [/∞/g, " infinity "],
  [/∂/g, " the partial derivative of "],
  [/∇/g, " the gradient of "],
  [/∆|Δ/g, " the change in "],
  [/π/g, " pi "],
  [/∈/g, " is an element of "],
  [/∉/g, " is not an element of "],
  [/⊆/g, " is a subset of "],
  [/⊂/g, " is a proper subset of "],
  [/⊇/g, " is a superset of "],
  [/∪/g, " union "],
  [/∩/g, " intersection "],
  [/∅/g, " the empty set "],
  [/∀/g, " for all "],
  [/∃/g, " there exists "],
  [/∘/g, " composed with "],
  [/×/g, " times "],
  [/÷/g, " divided by "],
  [/·|⋅/g, " times "],
  [/Ω/g, " ohms "],
  [/µ|μ/g, " micro "],
  [/°/g, " degrees "],
  [/‰/g, " per thousand "],
  [/%/g, " percent "],
  [/⇒/g, " implies "],
  [/\u00B2/g, " squared "],
  [/\u00B3/g, " cubed "],
  [/\u2070/g, " to the power of zero "],
  [/\u00B9/g, " to the power of one "],
  [/\u2074/g, " to the power of four "],
  [/\u2075/g, " to the power of five "],
  [/\u2076/g, " to the power of six "],
  [/\u2077/g, " to the power of seven "],
  [/\u2078/g, " to the power of eight "],
  [/\u2079/g, " to the power of nine "],
];

const ABBREVIATION_EXPANSIONS: Array<[RegExp, string]> = [
  [/\bi\.e\./gi, "that is"],
  [/\be\.g\./gi, "for example"],
  [/\betc\./gi, "et cetera"],
  [/\bvs\.?/gi, "versus"],
  [/\bw\.r\.t\./gi, "with respect to"],
  [/\biff\b/gi, "if and only if"],
  [/\bQ\.?E\.?D\.?/g, "which completes the proof"],
  [/\bapprox\./gi, "approximately"],
  [/\bmax\./gi, "maximum"],
  [/\bmin\./gi, "minimum"],
  [/\bFig\./g, "Figure"],
  [/\bEq\./g, "Equation"],
];

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–");
}

/**
 * Convert dense, visual-heavy text into words that sound natural when spoken.
 * This is the heart of "no diagrams required".
 */
export function toSpokenText(raw: string): string {
  let text = raw ?? "";
  text = decodeEntities(text);
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/`([^`]*)`/g, "$1");
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
  text = text.replace(/https?:\/\/\S+/g, "a web link");
  text = text.replace(/^\s*#{1,6}\s*/gm, "");
  text = text.replace(/^\s*[-*•]\s+/gm, "");
  text = text.replace(/^\s*\d+[.)]\s+/gm, "");
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/__([^_]+)__/g, "$1");
  text = text.replace(/[*_]{1}([^*_]+)[*_]{1}/g, "$1");

  // Citations and references that would be nonsense aloud.
  text = text.replace(/\[\s*\d+(?:\s*[,–-]\s*\d+)*\s*\]/g, " ");
  text = text.replace(/\([A-Z][A-Za-z.'-]+(?:\s+(?:et al\.?|and|&)\s+[A-Za-z.'-]+)*,\s*\d{4}[a-z]?\)/g, " ");
  text = text.replace(/\b(?:see|refer to|as in)\s+(?:figure|fig\.?|equation|eq\.?|table|section)\s*\d+(?:\.\d+)*/gi, "shown earlier");

  // x^2, x^{n}, a_1, a_{i}
  text = text.replace(
    /\b([A-Za-z])\s*\^\s*\{?([A-Za-z0-9+\-]+)\}?/g,
    (_match, base: string, exponent: string) => {
      if (exponent === "2") return `${base} squared`;
      if (exponent === "3") return `${base} cubed`;
      return `${base} to the power of ${exponent}`;
    },
  );
  text = text.replace(
    /\b([A-Za-z])\s*_\s*\{?(\d+)\}?/g,
    (_match, base: string, sub: string) => `${base} sub ${sub}`,
  );

  // Simple numeric fractions: "3/4" → "3 over 4".
  text = text.replace(/(\d)\s*\/\s*(\d)/g, "$1 over $2");

  for (const [pattern, replacement] of SYMBOL_RULES) {
    text = typeof replacement === "string" ? text.replace(pattern, replacement) : text.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of ABBREVIATION_EXPANSIONS) {
    text = text.replace(pattern, replacement);
  }

  text = text.replace(/&/g, " and ");
  text = text.replace(/[“”]/g, '"');
  text = text.replace(/[‘’]/g, "'");
  text = text.replace(/\s+/g, " ");
  text = text.replace(/\s+([,.;:!?])/g, "$1");
  text = text.replace(/\s{2,}/g, " ");
  return text.trim();
}

/**
 * Sentence splitter that understands decimals, initials and common academic
 * abbreviations, so "Fig. 2" does not become two sentences.
 */
export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];

  const sentences: string[] = [];
  let start = 0;

  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];
    if (char !== "." && char !== "!" && char !== "?") continue;

    const next = clean[i + 1];
    const isEnd = next === undefined || /\s/.test(next);
    if (!isEnd) continue;

    if (char === ".") {
      const previous = clean[i - 1] ?? "";
      const nextNonSpace = clean.slice(i + 1).match(/^\s*(.)/)?.[1] ?? "";
      if (/\d/.test(previous) && /\d/.test(nextNonSpace)) continue;
      const before = clean.slice(start, i);
      const word = before.match(/([A-Za-z.]+)$/)?.[1]?.toLowerCase() ?? "";
      if (ABBREVIATIONS.has(word.replace(/\.$/, ""))) continue;
      if (/^[A-Z]$/.test(word)) continue;
      if (/^[a-z]$/.test(word) && before.length < 3) continue;
    }

    const sentence = clean.slice(start, i + 1).trim();
    if (sentence) sentences.push(sentence);
    start = i + 1;
  }

  const tail = clean.slice(start).trim();
  if (tail) sentences.push(/[.!?]$/.test(tail) ? tail : `${tail}.`);

  return sentences.filter((sentence) => sentence.replace(/[^\w]/g, "").length > 0);
}

/** Break a long sentence at semicolons, or at commas once it runs past ~26 words. */
export function breakLongSentence(sentence: string): string[] {
  const words = sentence.split(/\s+/).length;
  if (words <= 26) return [sentence];

  const parts = sentence
    .split(/;\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length > 1) {
    return parts.flatMap((part, index) =>
      index < parts.length - 1 && !/[.!?]$/.test(part) ? [`${part}.`] : [part],
    );
  }

  const clauses = sentence
    .split(/,\s+(?=(?:which|where|because|so|but|while|although|since)\b)/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (clauses.length > 1) {
    return clauses.map((clause, index) =>
      index < clauses.length - 1 && !/[.!?]$/.test(clause) ? `${clause}.` : clause,
    );
  }

  return [sentence];
}

export function extractKeyTerms(text: string, limit = 8): string[] {
  const counts = new Map<string, number>();
  const words = text.toLowerCase().match(/[a-z][a-z0-9'-]{3,}/g) ?? [];
  for (const word of words) {
    const cleaned = word.replace(/['-]+$/g, "");
    if (STOPWORDS.has(cleaned)) continue;
    counts.set(cleaned, (counts.get(cleaned) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([word]) => word);
}

const LEAD_INS = ["First,", "Next,", "Then,", "After that,", "Finally,"];

/**
 * Words that can safely lose their capital when a lead-in such as "Then,"
 * is placed in front of them. Proper nouns (Bubble sort, XOR, Karnaugh) and
 * acronyms are deliberately left alone.
 */
const MERGEABLE_FIRST_WORDS = new Set([
  "each", "every", "if", "a", "an", "the", "after", "from", "to", "when", "while",
  "because", "it", "in", "on", "so", "this", "that", "these", "those", "no", "not",
  "only", "most", "some", "two", "three", "one", "then", "next", "finally", "first",
  "both", "any", "all", "at", "by", "for", "with", "without", "inside", "outside",
  "hardware", "software", "groups", "group", "columns", "column", "rows", "row",
]);

function mergeLeadIn(leadIn: string, body: string): string {
  const match = body.match(/^([^A-Za-z]*)([A-Za-z][A-Za-z'-]*)/);
  if (!match) return `${leadIn} ${body}`;
  const [, prefix, firstWord] = match;
  if (!MERGEABLE_FIRST_WORDS.has(firstWord.toLowerCase())) return `${leadIn} ${body}`;
  const start = prefix.length;
  return `${leadIn} ${prefix}${body.charAt(start).toLowerCase()}${body.slice(start + 1)}`;
}

function titleFrom(sentence: string, fallback: string): string {
  const words = sentence
    .replace(/^[^A-Za-z0-9]+/, "")
    .split(/\s+/)
    .slice(0, 7)
    .join(" ")
    .replace(/[,;:.]$/, "");
  if (!words) return fallback;
  const title = words.charAt(0).toUpperCase() + words.slice(1);
  return words.split(/\s+/).length < sentence.split(/\s+/).length ? `${title}…` : title;
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "lesson"
  );
}

/** Small, stable string hash so the same notes always produce the same lesson id. */
function hashString(value: string): string {
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash).toString(36);
}

function makeStep(index: number, total: number, sentences: string[], title: string): MicroStep {
  const label = `Step ${index + 1} of ${total}`;
  const body = sentences.join(" ");
  const leadIn = LEAD_INS[Math.min(index, LEAD_INS.length - 1)];
  const spokenBody = /^(first|next|then|after that|finally)/i.test(body)
    ? body
    : mergeLeadIn(leadIn, body);
  return {
    id: `step-${index + 1}`,
    index,
    label,
    title,
    sentences,
    text: `${label}. ${spokenBody}`,
    keyTerms: extractKeyTerms(body, 6),
  };
}

/** Distribute units into `k` balanced chunks. */
function chunk<T>(items: T[], k: number): T[][] {
  const size = Math.max(1, Math.floor(items.length / k));
  const chunks: T[][] = [];
  let cursor = 0;
  for (let i = 0; i < k; i += 1) {
    const remainingChunks = k - i;
    const remainingItems = items.length - cursor;
    const take = i === k - 1 ? remainingItems : Math.max(1, Math.round(remainingItems / remainingChunks));
    chunks.push(items.slice(cursor, cursor + take));
    cursor += take;
    if (cursor >= items.length) break;
  }
  return chunks.filter((c) => c.length > 0);
}

function buildClozeQuestions(steps: MicroStep[], topic: string): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const candidates = steps.filter((step) => step.keyTerms.length >= 2).slice(0, 4);

  for (const step of candidates) {
    const term = step.keyTerms[0];
    const sentence =
      step.sentences.find((s) => s.toLowerCase().includes(term.toLowerCase())) ?? step.sentences[0];
    if (!sentence) continue;
    const pattern = new RegExp(`\\b${escapeRegExp(term)}\\w*\\b`, "i");
    if (!pattern.test(sentence)) continue;
    const blanked = sentence.replace(pattern, "blank");
    questions.push({
      id: `quiz-${step.index}-cloze`,
      prompt: `Fill in the missing word. ${blanked} What is the missing word?`,
      keywords: [term, ...step.keyTerms.slice(1, 3)],
      hint: `It starts with the letter ${term.charAt(0).toUpperCase()}, and it appears in step ${step.index + 1}.`,
      modelAnswer: sentence,
    });
  }

  if (questions.length === 0) {
    questions.push({
      id: "quiz-open",
      prompt: `In your own words, what is the main idea of ${topic}?`,
      keywords: steps.flatMap((step) => step.keyTerms).slice(0, 6),
      hint: "Think about what the lesson repeated most often.",
      modelAnswer: steps.map((step) => step.sentences.join(" ")).join(" "),
    });
  }

  return questions;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SCaffold_TEMPLATES = (topic: string) => [
  {
    title: `What ${topic} is for`,
    sentences: [
      `Say ${topic} out loud in one sentence. What problem does it solve?`,
      `Name the one idea you would keep if you could only keep one.`,
    ],
  },
  {
    title: `The parts of ${topic}`,
    sentences: [
      `List the two or three ideas ${topic} depends on, in the order they happen.`,
      `For each part, say what goes in and what comes out.`,
    ],
  },
  {
    title: `One worked example`,
    sentences: [
      `Choose the smallest example you can and walk through it by hand, narrating every move.`,
      `If you get stuck, that spot is exactly what to ask your tutor about.`,
    ],
  },
  {
    title: `The rule that never changes`,
    sentences: [
      `Find the rule that always stays true about ${topic}, even when the example changes.`,
      `Say the rule as a short sentence you could repeat in an exam.`,
    ],
  },
  {
    title: `Teach it back`,
    sentences: [
      `Explain ${topic} to someone who has never seen it, without notes.`,
      `Where your explanation gets fuzzy, that is where to study next.`,
    ],
  },
];

function buildFromScaffold(topic: string): Lesson {
  const templates = SCaffold_TEMPLATES(topic);
  const steps = templates.map((template, index) =>
    makeStep(index, templates.length, template.sentences.map(toSpokenText), template.title),
  );
  return {
    id: slugify(topic),
    topic,
    source: "scaffold",
    input: topic,
    steps,
    quiz: [
      {
        id: "quiz-scaffold-1",
        prompt: `In one sentence, what problem does ${topic} solve?`,
        keywords: extractKeyTerms(topic, 3).concat(["problem", "solve", "use", "help"]),
        hint: "Think about what would go wrong without it.",
        modelAnswer: steps[0].sentences.join(" "),
      },
      {
        id: "quiz-scaffold-2",
        prompt: `What rule always stays true about ${topic}?`,
        keywords: extractKeyTerms(topic, 2).concat(["rule", "always", "true", "must"]),
        hint: "It is the sentence you would write at the top of your exam page.",
        modelAnswer: steps[3].sentences.join(" "),
      },
    ],
    createdAt: Date.now(),
  };
}

export function buildFromNotes(notes: string): Lesson {
  const cleaned = toSpokenText(notes);
  let units = splitSentences(cleaned).flatMap(breakLongSentence);

  // Drop stubs like "Introduction." and exact duplicates.
  const seen = new Set<string>();
  units = units.filter((unit) => {
    const key = unit.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (key.length < 12 || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const trimmed = units.slice(0, 12);
  const truncated = units.length > 12;

  // Very short notes: split remaining sentences further so we still get 4 steps.
  while (trimmed.length < 4 && trimmed.some((unit) => unit.split(/\s+/).length > 10)) {
    const longestIndex = trimmed.reduce(
      (best, unit, index) => (unit.split(/\s+/).length > trimmed[best].split(/\s+/).length ? index : best),
      0,
    );
    const longest = trimmed[longestIndex];
    const words = longest.split(/\s+/);
    const middle = Math.floor(words.length / 2);
    const first = words.slice(0, middle).join(" ").replace(/[,;:]$/, "") + ".";
    const second = words.slice(middle).join(" ");
    trimmed.splice(longestIndex, 1, first, /[.!?]$/.test(second) ? second : `${second}.`);
  }

  const steps: MicroStep[] = [];

  if (trimmed.length >= 4) {
    const target = Math.min(5, trimmed.length);
    const chunks = chunk(trimmed, target);
    chunks.forEach((sentences, index) => {
      steps.push(
        makeStep(
          index,
          chunks.length,
          sentences,
          titleFrom(sentences[0] ?? "", `Part ${index + 1}`),
        ),
      );
    });
  } else {
    trimmed.forEach((sentence, index) => {
      steps.push(makeStep(index, trimmed.length, [sentence], titleFrom(sentence, `Part ${index + 1}`)));
    });
  }

  if (steps.length < 4) {
    const topic = trimmed[0] ?? "your notes";
    const extra = SCaffold_TEMPLATES(topic).slice(0, 4 - steps.length);
    extra.forEach((template, offset) => {
      steps.push(
        makeStep(
          steps.length,
          steps.length + extra.length,
          template.sentences.map(toSpokenText),
          template.title,
        ),
      );
      void offset;
    });
    // Re-label so "Step x of y" matches the final count.
    steps.forEach((step, index) => {
      steps[index] = makeStep(index, steps.length, step.sentences, step.title);
    });
  }

  if (truncated && steps.length > 0) {
    steps[0] = {
      ...steps[0],
      sentences: [`Your notes were long, so I kept the first twelve sentences.`, ...steps[0].sentences],
      text: `Step 1 of ${steps.length}. Your notes were long, so I kept the first twelve sentences. ${steps[0].sentences.join(" ")}`,
    };
  }

  const topic = trimmed[0] ? titleFrom(trimmed[0], "Your notes").replace(/…$/, "") : "Your notes";

  return {
    id: `notes-${slugify(topic)}-${hashString(notes)}`,
    topic,
    source: "notes",
    input: notes,
    steps,
    quiz: buildClozeQuestions(steps, topic),
    createdAt: Date.now(),
  };
}

/** Decide whether the input is a topic name or a wall of notes. */
export function looksLikeNotes(input: string): boolean {
  const text = input.trim();
  if (text.length > 240) return true;
  if ((text.match(/[.!?;]/g) ?? []).length >= 3) return true;
  if (text.split(/\n+/).filter((line) => line.trim().length > 30).length >= 2) return true;
  return text.split(/\s+/).length > 22;
}

export function buildLesson(input: string): Lesson {
  const text = input.trim();
  if (!text) {
    throw new Error("Type a topic or paste some notes first.");
  }

  if (!looksLikeNotes(text)) {
    const curated = findCuratedTopic(text);
    if (curated) {
      const steps = curated.steps.map((step, index) =>
        makeStep(
          index,
          curated.steps.length,
          step.sentences.map(toSpokenText),
          step.title,
        ),
      );
      return {
        id: `library-${curated.id}`,
        topic: curated.title,
        source: "library",
        input: text,
        steps,
        quiz: curated.quiz.map((question, index) => ({
          ...question,
          id: `quiz-${curated.id}-${index}`,
        })),
        createdAt: Date.now(),
      };
    }
    return buildFromScaffold(text);
  }

  return buildFromNotes(text);
}

/* ------------------------------------------------------------------ */
/* Answer scoring                                                      */
/* ------------------------------------------------------------------ */

export type Verdict = "strong" | "partial" | "miss";

export type Evaluation = {
  verdict: Verdict;
  matched: string[];
  feedback: string;
};

const SYNONYMS: Record<string, string> = {
  one: "1",
  won: "1",
  zero: "0",
  oh: "0",
  true: "1",
  yes: "1",
  false: "0",
  no: "0",
  swap: "exchange",
  swaps: "exchange",
  swapping: "exchange",
  exchange: "exchange",
  exchanges: "exchange",
  neighbour: "adjacent",
  neighbor: "adjacent",
  neighbours: "adjacent",
  neighbors: "adjacent",
  next: "adjacent",
  sorted: "sort",
  sorting: "sort",
  sorts: "sort",
  output: "result",
  answer: "result",
  biggest: "largest",
  greatest: "largest",
  maximum: "largest",
  max: "largest",
  smallest: "least",
  minimum: "least",
};

function stem(word: string): string {
  let value = word.toLowerCase().replace(/[^a-z0-9]/g, "");
  value = SYNONYMS[value] ?? value;
  return value.replace(/(ing|ed|es|s)$/,"").slice(0, 12);
}

const STRONG_FEEDBACK = [
  "That's it. You captured the main idea.",
  "Exactly right. Your explanation holds up.",
  "Yes. That is the idea, in your own words.",
  "Well said. That is the core of it.",
];

const PARTIAL_FEEDBACK = [
  "Good start. You are on the right track.",
  "Close. You have part of it.",
  "Nice. There is one more piece to add.",
];

const MISS_FEEDBACK = [
  "Not quite, and that is fine. Listen to this version.",
  "Thanks for trying. Here is how the material puts it.",
  "That is a useful guess. Here is the idea the lesson used.",
];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function evaluateAnswer(answer: string, keywords: string[], modelAnswer: string): Evaluation {
  const answerStems = new Set(
    (answer.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) ?? [])
      .filter((word) => !STOPWORDS.has(word))
      .map(stem),
  );

  const keyStems = keywords
    .flatMap((keyword) => keyword.toLowerCase().split(/\s+/))
    .filter((word) => word.length > 2 && !STOPWORDS.has(word))
    .map(stem);

  const uniqueKeys = [...new Set(keyStems)].filter(Boolean);
  const matched = uniqueKeys.filter((key) => {
    if (answerStems.has(key)) return true;
    for (const token of answerStems) {
      if (token.length >= 3 && (token.startsWith(key) || key.startsWith(token))) return true;
    }
    return false;
  });

  const ratio = uniqueKeys.length === 0 ? 0 : matched.length / uniqueKeys.length;
  const verdict: Verdict =
    matched.length >= 2 || ratio >= 0.5 ? "strong" : matched.length === 1 ? "partial" : "miss";

  let feedback = "";
  if (verdict === "strong") feedback = pick(STRONG_FEEDBACK);
  else if (verdict === "partial") feedback = pick(PARTIAL_FEEDBACK);
  else feedback = `${pick(MISS_FEEDBACK)} ${modelAnswer}`;

  return { verdict, matched, feedback };
}

/** Progress as a human sentence, used by the spoken progress summary. */
export function describeProgress(completed: number, total: number): string {
  if (total === 0) return "You have not started a lesson yet.";
  if (completed >= total) return `You have finished all ${total} steps. That is a full pass.`;
  return `${completed} of ${total} steps done. ${total - completed} to go.`;
}
