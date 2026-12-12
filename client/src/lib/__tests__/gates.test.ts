import { describe, expect, it } from "vitest";
import { describeState, evaluateGate, type Bit } from "../gates";

const combinations: Array<[Bit, Bit]> = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

describe("evaluateGate", () => {
  it("matches the AND truth table", () => {
    expect(combinations.map(([a, b]) => evaluateGate("AND", a, b))).toEqual([0, 0, 0, 1]);
  });

  it("matches the OR truth table", () => {
    expect(combinations.map(([a, b]) => evaluateGate("OR", a, b))).toEqual([0, 1, 1, 1]);
  });

  it("matches the XOR truth table", () => {
    expect(combinations.map(([a, b]) => evaluateGate("XOR", a, b))).toEqual([0, 1, 1, 0]);
  });

  it("matches the NAND truth table", () => {
    expect(combinations.map(([a, b]) => evaluateGate("NAND", a, b))).toEqual([1, 1, 1, 0]);
  });

  it("describes the state in words", () => {
    expect(describeState("XOR", 1, 0)).toBe(
      "XOR gate. Input A is one, input B is zero. The output is one.",
    );
  });
});
