import { describe, expect, it } from "vitest";
import { bubbleStep, createBubbleState, isSorted, randomArray, shouldSwap } from "../bubble";

function runToEnd(array: number[]) {
  let state = createBubbleState(array);
  let result = bubbleStep(state);
  let guard = 0;
  while (!result.finished && guard < 100) {
    state = result.state;
    result = bubbleStep(state);
    guard += 1;
  }
  return result;
}

describe("bubble sort state machine", () => {
  it("sorts a five number array", () => {
    const result = runToEnd([5, 2, 4, 1, 3]);
    expect(result.state.array).toEqual([1, 2, 3, 4, 5]);
    expect(result.finished).toBe(true);
  });

  it("uses ten comparisons in the worst case", () => {
    const result = runToEnd([5, 4, 3, 2, 1]);
    expect(result.state.array).toEqual([1, 2, 3, 4, 5]);
    expect(result.state.comparisons).toBe(10);
    expect(result.state.swaps).toBe(10);
  });

  it("stops early when a pass makes no swaps", () => {
    const result = runToEnd([1, 2, 3, 5, 4]);
    expect(result.state.array).toEqual([1, 2, 3, 4, 5]);
    expect(result.state.comparisons).toBeLessThan(10);
  });

  it("reports a swap when the left value is larger", () => {
    const result = bubbleStep(createBubbleState([2, 1, 3]));
    expect(result.swapped).toBe(true);
    expect(result.state.array).toEqual([1, 2, 3]);
    expect(result.message).toContain("swap");
  });

  it("leaves an ordered pair alone", () => {
    const result = bubbleStep(createBubbleState([1, 2, 3]));
    expect(result.swapped).toBe(false);
    expect(result.message).toContain("nothing moves");
  });

  it("treats an already sorted array as finished", () => {
    const state = createBubbleState([1, 2, 3, 4, 5]);
    expect(state.sorted).toBe(false);
    const result = runToEnd([1, 2, 3, 4, 5]);
    expect(result.state.comparisons).toBeLessThanOrEqual(4);
  });

  it("shuffles without losing values", () => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const array = randomArray(5);
      expect([...array].sort()).toEqual([1, 2, 3, 4, 5]);
    }
  });

  it("exposes the comparison rule", () => {
    expect(shouldSwap(5, 2)).toBe(true);
    expect(shouldSwap(2, 5)).toBe(false);
    expect(isSorted([1, 2, 2, 3])).toBe(true);
    expect(isSorted([1, 3, 2])).toBe(false);
  });
});
