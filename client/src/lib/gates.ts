export type Gate = "AND" | "OR" | "XOR" | "NAND";

export const GATES: Gate[] = ["AND", "OR", "XOR", "NAND"];

export type Bit = 0 | 1;

export function evaluateGate(gate: Gate, a: Bit, b: Bit): Bit {
  switch (gate) {
    case "AND":
      return a === 1 && b === 1 ? 1 : 0;
    case "OR":
      return a === 1 || b === 1 ? 1 : 0;
    case "XOR":
      return a !== b ? 1 : 0;
    case "NAND":
      return a === 1 && b === 1 ? 0 : 1;
  }
}

export function gateDescription(gate: Gate): string {
  switch (gate) {
    case "AND":
      return "AND gives one only when both inputs are one.";
    case "OR":
      return "OR gives one when either input is one, or both.";
    case "XOR":
      return "XOR gives one only when the inputs are different.";
    case "NAND":
      return "NAND is AND flipped: it gives zero only when both inputs are one.";
  }
}

export function describeBit(bit: Bit): string {
  return bit === 1 ? "one" : "zero";
}

export function describeState(gate: Gate, a: Bit, b: Bit): string {
  const output = evaluateGate(gate, a, b);
  return `${gate} gate. Input A is ${describeBit(a)}, input B is ${describeBit(b)}. The output is ${describeBit(output)}.`;
}
