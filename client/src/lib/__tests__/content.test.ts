import { describe, expect, it } from "vitest";
import {
  breakLongSentence,
  buildLesson,
  evaluateAnswer,
  looksLikeNotes,
  splitSentences,
  toSpokenText,
} from "../content";

describe("toSpokenText", () => {
  it("turns logic and math symbols into spoken words", () => {
    const spoken = toSpokenText("x² ≤ 4 ∧ y ≠ 0");
    expect(spoken).toContain("x squared");
    expect(spoken).toContain("is less than or equal to");
    expect(spoken).toContain("and");
    expect(spoken).toContain("is not equal to");
    expect(spoken).not.toMatch(/[∧≠≤²]/);
  });

  it("expands exponents, subscripts and programming operators", () => {
    const spoken = toSpokenText("a^{n} + b_2 <= 10 && c != 3");
    expect(spoken).toContain("a to the power of n");
    expect(spoken).toContain("b sub 2");
    expect(spoken).toContain("is less than or equal to");
    expect(spoken).toContain("is not equal to");
  });

  it("strips markup, citations and figure references", () => {
    const spoken = toSpokenText("**Key idea** [12] as in Fig. 3, see https://example.com");
    expect(spoken).toContain("Key idea");
    expect(spoken).not.toContain("http");
    expect(spoken).not.toContain("[12]");
    expect(spoken).not.toContain("Fig.");
  });

  it("expands academic abbreviations", () => {
    expect(toSpokenText("Use XOR, i.e. exclusive or, e.g. in adders.")).toContain("that is");
    expect(toSpokenText("e.g. a test")).toContain("for example");
  });
});

describe("splitSentences", () => {
  it("keeps abbreviations and decimals inside one sentence", () => {
    const sentences = splitSentences("Fig. 2 shows 3.5 volts. It works well.");
    expect(sentences).toHaveLength(2);
    expect(sentences[0]).toContain("3.5");
  });

  it("breaks long sentences at semicolons", () => {
    const long = `${"word ".repeat(30)}; and then ${"more ".repeat(5)}`;
    const sentences = breakLongSentence(long.trim());
    expect(sentences.length).toBeGreaterThan(1);
  });
});

describe("buildLesson", () => {
  it("uses the curated library for known topics", () => {
    const lesson = buildLesson("Bubble sort");
    expect(lesson.source).toBe("library");
    expect(lesson.steps).toHaveLength(5);
    expect(lesson.steps[0].text).toMatch(/^Step 1 of 5\./);
    expect(lesson.quiz.length).toBeGreaterThanOrEqual(3);
  });

  it("turns dense notes into four or five micro-steps", () => {
    const notes = [
      "A multiplexer selects one of several inputs and sends it to a single output.",
      "The select lines decide which input passes through, so two select lines choose among four inputs.",
      "Inside, each input has an AND gate that is enabled only when its select code matches.",
      "The AND outputs are joined by an OR gate, so exactly one signal reaches the output.",
      "Multiplexers are used in data routing, and they can also implement arbitrary logic functions.",
      "A demultiplexer does the opposite: one input is routed to one of many outputs.",
    ].join(" ");

    const lesson = buildLesson(notes);
    expect(lesson.source).toBe("notes");
    expect(lesson.steps.length).toBeGreaterThanOrEqual(4);
    expect(lesson.steps.length).toBeLessThanOrEqual(5);
    for (const step of lesson.steps) {
      expect(step.sentences.length).toBeGreaterThan(0);
      expect(step.text).toContain("Step ");
    }
  });

  it("falls back to a study scaffold for unknown topics", () => {
    const lesson = buildLesson("Thermodynamic entropy in turbines");
    expect(lesson.source).toBe("scaffold");
    expect(lesson.steps).toHaveLength(5);
  });

  it("produces the same id for the same notes", () => {
    const notes = "Resistors limit current. Capacitors store charge. Inductors store energy.";
    expect(buildLesson(notes).id).toBe(buildLesson(notes).id);
  });
});

describe("looksLikeNotes", () => {
  it("separates topics from pasted text", () => {
    expect(looksLikeNotes("Karnaugh maps")).toBe(false);
    expect(looksLikeNotes("First. Second. Third. Fourth.")).toBe(true);
  });
});

describe("evaluateAnswer", () => {
  it("rewards an answer that covers the key terms", () => {
    const result = evaluateAnswer(
      "The output is zero because AND needs both inputs to be one",
      ["zero", "0", "false", "both"],
      "The output is zero.",
    );
    expect(result.verdict).toBe("strong");
    expect(result.feedback.length).toBeGreaterThan(0);
  });

  it("gives a partial verdict for one matching term", () => {
    const result = evaluateAnswer("zero", ["zero", "output", "gate"], "Zero.");
    expect(result.verdict).toBe("partial");
  });

  it("treats zero and false as the same idea", () => {
    const result = evaluateAnswer("false", ["zero", "false"], "Zero.");
    expect(result.verdict).toBe("strong");
  });

  it("replays the model answer after a miss", () => {
    const result = evaluateAnswer("bananas", ["zero", "false"], "The output is zero.");
    expect(result.verdict).toBe("miss");
    expect(result.feedback).toContain("The output is zero.");
  });
});
