/**
 * Bubble sort as an explicit, resumable state machine, so the lab can step
 * forward one comparison at a time (and step back with an undo stack).
 */

export type BubbleState = {
  array: number[];
  /** Index of the left element of the next comparison. */
  i: number;
  pass: number;
  comparisons: number;
  swaps: number;
  swapsThisPass: number;
  sorted: boolean;
};

export type BubbleStepResult = {
  state: BubbleState;
  compared: [number, number] | null;
  swapped: boolean;
  passEnded: boolean;
  finished: boolean;
  message: string;
};

export function createBubbleState(array: number[] = [5, 2, 4, 1, 3]): BubbleState {
  return {
    array: [...array],
    i: 0,
    pass: 0,
    comparisons: 0,
    swaps: 0,
    swapsThisPass: 0,
    sorted: array.length < 2,
  };
}

export function shouldSwap(left: number, right: number): boolean {
  return left > right;
}

export function isSorted(array: number[]): boolean {
  return array.every((value, index) => index === 0 || array[index - 1] <= value);
}

export function randomArray(size = 5): number[] {
  const values = Array.from({ length: size }, (_, index) => index + 1);
  for (let i = values.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function describeArray(array: number[]): string {
  return `The array is ${array.join(", ")}.`;
}

export function bubbleStep(state: BubbleState): BubbleStepResult {
  const n = state.array.length;

  if (state.sorted || n < 2) {
    return {
      state,
      compared: null,
      swapped: false,
      passEnded: false,
      finished: true,
      message: "The array is already sorted.",
    };
  }

  let { array, i, pass, comparisons, swaps, swapsThisPass } = state;
  array = [...array];

  // Beginning a new pass (or the very first one).
  if (i > n - 2 - pass) {
    if (pass > 0 && swapsThisPass === 0) {
      const sorted = { array, i, pass, comparisons, swaps, swapsThisPass, sorted: true };
      return {
        state: sorted,
        compared: null,
        swapped: false,
        passEnded: true,
        finished: true,
        message: `A whole pass with no swaps, so the array is sorted. ${comparisons} comparisons, ${swaps} swaps.`,
      };
    }
    pass += 1;
    i = 0;
    swapsThisPass = 0;
    if (pass > n - 2) {
      const sorted = { array, i: 0, pass, comparisons, swaps, swapsThisPass, sorted: true };
      return {
        state: sorted,
        compared: null,
        swapped: false,
        passEnded: true,
        finished: true,
        message: `Sorted. ${comparisons} comparisons and ${swaps} swaps in total.`,
      };
    }
  }

  const left = array[i];
  const right = array[i + 1];
  const swapped = shouldSwap(left, right);

  if (swapped) {
    array[i] = right;
    array[i + 1] = left;
    swaps += 1;
    swapsThisPass += 1;
  }

  comparisons += 1;
  i += 1;

  const passEnded = i > n - 2 - pass;
  let finished = false;
  let message: string;

  if (swapped) {
    message = `Compare ${left} and ${right}. ${left} is larger, so they swap. Position ${i} now holds ${right}.`;
  } else {
    message = `Compare ${left} and ${right}. They are already in order, so nothing moves.`;
  }

  if (passEnded) {
    if (pass >= n - 2) {
      finished = true;
      message += ` That was the last pass. Sorted: ${array.join(", ")}.`;
    } else if (swapsThisPass === 0) {
      finished = true;
      message += ` No swaps in this pass, so the array is sorted: ${array.join(", ")}.`;
    } else {
      message += ` Pass ${pass + 1} done. ${n - 1 - pass} values still unsorted.`;
    }
  }

  return {
    state: {
      array,
      i,
      pass,
      comparisons,
      swaps,
      swapsThisPass,
      sorted: finished,
    },
    compared: [left, right],
    swapped,
    passEnded,
    finished,
    message,
  };
}
