/**
 * Curated lessons for the topics a first-year engineering or CS student is
 * most likely to type. Each lesson is already written as short spoken
 * sentences, so it needs no rewriting before narration.
 */

export type CuratedStep = { title: string; sentences: string[] };

export type CuratedQuestion = {
  prompt: string;
  keywords: string[];
  hint: string;
  modelAnswer: string;
};

export type CuratedTopic = {
  id: string;
  title: string;
  keywords: string[];
  blurb: string;
  steps: CuratedStep[];
  quiz: CuratedQuestion[];
};

export const LIBRARY: CuratedTopic[] = [
  {
    id: "logic-gates",
    title: "Logic gates: AND, OR, XOR and NAND",
    keywords: ["logic gate", "logic gates", "and gate", "or gate", "xor", "nand", "boolean gate", "digital logic gate"],
    blurb: "Four gates, one rule each, and how to hear the output.",
    steps: [
      {
        title: "A gate is a decision machine",
        sentences: [
          "A logic gate is a tiny decision machine with inputs and one output.",
          "Each input is either one, which means true, or zero, which means false.",
        ],
      },
      {
        title: "AND needs both inputs",
        sentences: [
          "AND gives one only when input A and input B are both one.",
          "If either input is zero, the output is zero. Think of two switches in a row: both must be closed.",
        ],
      },
      {
        title: "OR needs one input",
        sentences: [
          "OR gives one when either input is one, or when both are.",
          "It gives zero only when both inputs are zero. Think of two switches side by side: either one is enough.",
        ],
      },
      {
        title: "XOR wants a difference",
        sentences: [
          "XOR means exclusive or, and it gives one only when the inputs are different.",
          "One and zero gives one. Zero and one gives one. Two ones gives zero, and two zeros gives zero.",
        ],
      },
      {
        title: "NAND is the inverted AND",
        sentences: [
          "NAND is AND with the answer flipped.",
          "It gives zero only when both inputs are one, and one in every other case. NAND is special because you can build any other gate from it.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What does an AND gate output when input A is one and input B is zero?",
        keywords: ["zero", "0", "false", "off"],
        hint: "AND needs both inputs to be one.",
        modelAnswer: "The output is zero, because AND needs both inputs to be one.",
      },
      {
        prompt: "Which gate outputs one only when its two inputs are different?",
        keywords: ["xor", "exclusive or"],
        hint: "It is the gate that compares the inputs instead of combining them.",
        modelAnswer: "XOR, the exclusive or gate, outputs one only when the inputs differ.",
      },
      {
        prompt: "Why do engineers say NAND is a universal gate?",
        keywords: ["build", "any", "other", "universal", "combination", "everything"],
        hint: "Think about what you can construct if you only have NAND chips.",
        modelAnswer: "Because you can build every other gate, and therefore any circuit, out of NAND gates alone.",
      },
    ],
  },
  {
    id: "truth-tables",
    title: "Truth tables",
    keywords: ["truth table", "truth tables", "truth-table"],
    blurb: "Every input combination, written down once.",
    steps: [
      {
        title: "One row per combination",
        sentences: [
          "A truth table lists every possible combination of inputs, one row each.",
          "With two inputs there are four rows, because each input can be zero or one.",
        ],
      },
      {
        title: "Order the rows consistently",
        sentences: [
          "Write the rows in a fixed order, usually counting up in binary: zero zero, zero one, one zero, one one.",
          "A fixed order means you never miss a case or count one twice.",
        ],
      },
      {
        title: "One output column per gate",
        sentences: [
          "Each gate gets its own output column, filled in by applying that gate's rule to the input columns.",
          "The table is finished only when every row has an output.",
        ],
      },
      {
        title: "Two gates, one table",
        sentences: [
          "For a circuit with several gates, add a column after each gate, working left to right.",
          "The last column is the circuit's final output, and it is the one you check against the specification.",
        ],
      },
      {
        title: "Read the table backwards",
        sentences: [
          "To design a circuit, start from the output column and collect the rows where the output is one.",
          "Each of those rows becomes a term, and OR-ing the terms gives you a working design.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "How many rows does a truth table need for three inputs?",
        keywords: ["eight", "8"],
        hint: "Each extra input doubles the number of rows.",
        modelAnswer: "Eight rows, because two to the power of three is eight.",
      },
      {
        prompt: "In what order do we usually list the input rows?",
        keywords: ["binary", "count", "counting", "order", "sequence"],
        hint: "It is the way you count from zero upwards.",
        modelAnswer: "Counting up in binary, starting from all zeros.",
      },
      {
        prompt: "How do you turn a finished truth table back into a circuit?",
        keywords: ["rows", "one", "output", "term", "or", "sum"],
        hint: "Look only at the rows where the answer is one.",
        modelAnswer: "Take every row whose output is one, turn each into a term, and OR the terms together.",
      },
    ],
  },
  {
    id: "karnaugh",
    title: "Karnaugh maps",
    keywords: ["karnaugh", "k-map", "kmap", "k map"],
    blurb: "A truth table folded into a grid you can simplify by grouping.",
    steps: [
      {
        title: "A truth table in a grid",
        sentences: [
          "A Karnaugh map is a truth table folded into a grid, so that neighbouring squares differ by only one input.",
          "That one-square difference is the whole trick: it is what makes simplification possible.",
        ],
      },
      {
        title: "Gray code labels",
        sentences: [
          "The row and column labels use Gray code, where only one bit changes between neighbours.",
          "So the order is zero zero, zero one, one one, one zero. Never the ordinary counting order.",
        ],
      },
      {
        title: "Group the ones",
        sentences: [
          "Put a one in every square whose output is one, then circle groups of ones.",
          "Groups must be powers of two in size: one, two, four or eight squares, and they must be rectangles.",
        ],
      },
      {
        title: "Bigger groups, shorter terms",
        sentences: [
          "A group of two removes one variable, a group of four removes two, and a group of eight removes three.",
          "Make each group as large as possible, and let groups overlap if that makes them bigger.",
        ],
      },
      {
        title: "Read off the answer",
        sentences: [
          "For each group, keep only the variables that stay the same across the whole group.",
          "OR those terms together and you have a simplified expression, usually shorter than the original.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "Why are Karnaugh map labels written in Gray code?",
        keywords: ["one", "bit", "change", "differ", "neighbour", "neighbor", "adjacent"],
        hint: "Think about how neighbouring squares must relate.",
        modelAnswer: "So that neighbouring squares differ by only one bit, which lets groups remove single variables.",
      },
      {
        prompt: "What group sizes are allowed on a Karnaugh map?",
        keywords: ["power", "two", "2", "1", "4", "8"],
        hint: "One, two, four, eight.",
        modelAnswer: "Groups must be powers of two: one, two, four or eight squares.",
      },
      {
        prompt: "How many variables does a group of four squares remove?",
        keywords: ["two", "2"],
        hint: "A group of two removes one variable.",
        modelAnswer: "A group of four removes two variables.",
      },
    ],
  },
  {
    id: "binary",
    title: "Binary numbers",
    keywords: ["binary", "binary numbers", "base 2", "bits"],
    blurb: "Counting with two digits, and converting both ways.",
    steps: [
      {
        title: "Two digits only",
        sentences: [
          "Binary is counting with only two digits, zero and one, and each digit is called a bit.",
          "When you run out of digits in a column you carry one to the next column, exactly as in decimal.",
        ],
      },
      {
        title: "Each place is a power of two",
        sentences: [
          "From right to left, the places are worth one, two, four, eight, sixteen and so on.",
          "So the binary number one zero one one means eight plus zero plus two plus one, which is eleven.",
        ],
      },
      {
        title: "Binary to decimal",
        sentences: [
          "To convert to decimal, add the place value of every column that holds a one.",
          "Skip the columns that hold a zero, because they add nothing.",
        ],
      },
      {
        title: "Decimal to binary",
        sentences: [
          "To convert the other way, find the largest power of two that fits, subtract it, and write a one.",
          "Repeat with the remainder until nothing is left, filling the skipped places with zeros.",
        ],
      },
      {
        title: "Why computers use it",
        sentences: [
          "Hardware is reliable when it only has to tell two states apart, such as high voltage and low voltage.",
          "Every number, letter and instruction in a computer is therefore stored as patterns of bits.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What is the binary number one zero one one in decimal?",
        keywords: ["eleven", "11"],
        hint: "Eight plus two plus one.",
        modelAnswer: "Eleven. Eight plus zero plus two plus one.",
      },
      {
        prompt: "What place values do the first four binary columns have, from the right?",
        keywords: ["one", "two", "four", "eight", "1", "2", "4", "8"],
        hint: "Each column doubles.",
        modelAnswer: "One, two, four and eight.",
      },
      {
        prompt: "Why do computers store data in binary rather than decimal?",
        keywords: ["two", "state", "voltage", "reliable", "hardware", "on", "off"],
        hint: "Think about what is easy for a transistor to do.",
        modelAnswer: "Because hardware can reliably distinguish two states, such as high and low voltage.",
      },
    ],
  },
  {
    id: "bubble-sort",
    title: "Bubble Sort",
    keywords: ["bubble sort", "bubble-sort", "bubblesort", "bubble"],
    blurb: "Compare neighbours, swap, repeat until quiet.",
    steps: [
      {
        title: "Compare neighbours",
        sentences: [
          "Bubble sort walks along the list comparing each pair of neighbours.",
          "If the left value is larger than the right value, the two swap places.",
        ],
      },
      {
        title: "The biggest value bubbles up",
        sentences: [
          "After one full pass, the largest value has moved all the way to the end.",
          "It is in its final position, so the next pass can stop one place earlier.",
        ],
      },
      {
        title: "Repeat with a shorter list",
        sentences: [
          "Each pass sorts one more value at the end, so the unsorted part shrinks by one every time.",
          "After n minus one passes, every value is in place.",
        ],
      },
      {
        title: "Stop early when nothing swaps",
        sentences: [
          "If a whole pass finishes with no swaps, the list was already sorted and you can stop immediately.",
          "That early exit is what makes bubble sort fast on nearly sorted data.",
        ],
      },
      {
        title: "Cost and when to use it",
        sentences: [
          "Bubble sort is easy to explain and easy to code, but it is slow on large lists.",
          "It takes on the order of n squared comparisons in the worst case, so it is a teaching tool more than a production tool.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "After the first pass of bubble sort, which value is guaranteed to be in its final place?",
        keywords: ["largest", "biggest", "maximum", "largest value", "max"],
        hint: "Think about what bubbles to the end.",
        modelAnswer: "The largest value, which has bubbled to the last position.",
      },
      {
        prompt: "When can bubble sort stop before running all its passes?",
        keywords: ["no swap", "swaps", "nothing", "already sorted", "zero swaps"],
        hint: "It is a sign the list is already in order.",
        modelAnswer: "When a complete pass makes no swaps, meaning the list is already sorted.",
      },
      {
        prompt: "What is the worst-case time cost of bubble sort?",
        keywords: ["n squared", "n2", "quadratic", "squared", "o of n squared"],
        hint: "It is quadratic.",
        modelAnswer: "On the order of n squared, which is quadratic time.",
      },
    ],
  },
  {
    id: "big-o",
    title: "Big-O notation",
    keywords: ["big o", "big-o", "bigo", "complexity", "asymptotic"],
    blurb: "How run time grows as the input grows.",
    steps: [
      {
        title: "Growth, not seconds",
        sentences: [
          "Big-O describes how an algorithm's work grows as the input gets larger, not how many seconds it takes.",
          "That makes it a fair way to compare two algorithms on the same problem.",
        ],
      },
      {
        title: "Drop the constants",
        sentences: [
          "Big-O keeps only the fastest-growing term and throws away constant factors.",
          "Three n plus twenty becomes simply O of n, because the twenty stops mattering for large inputs.",
        ],
      },
      {
        title: "The common growth rates",
        sentences: [
          "From fastest to slowest, the usual rates are constant, logarithmic, linear, n log n, quadratic and exponential.",
          "Binary search is logarithmic, a single loop is linear, and a loop inside a loop is usually quadratic.",
        ],
      },
      {
        title: "Best, worst and average",
        sentences: [
          "The same algorithm can have different costs depending on the input, so we quote best, worst and average cases.",
          "Unless someone says otherwise, Big-O means the worst case.",
        ],
      },
      {
        title: "Why it matters in practice",
        sentences: [
          "An O of n squared algorithm is fine for a hundred items and hopeless for a million.",
          "Knowing the growth rate tells you when to switch to a better data structure before the code becomes slow.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What does O of n mean in plain words?",
        keywords: ["linear", "grow", "proportional", "input", "size", "doubles"],
        hint: "Double the input, double the work.",
        modelAnswer: "The work grows linearly with the input size: double the input, double the work.",
      },
      {
        prompt: "Simplify three n plus twenty in Big-O.",
        keywords: ["o of n", "n", "linear"],
        hint: "Constants and small terms are dropped.",
        modelAnswer: "O of n, because only the fastest-growing term is kept.",
      },
      {
        prompt: "Which is slower for large inputs, O of n log n or O of n squared?",
        keywords: ["n squared", "quadratic", "squared"],
        hint: "Quadratic growth outruns everything except exponential.",
        modelAnswer: "O of n squared is slower; quadratic growth outruns n log n.",
      },
    ],
  },
  {
    id: "flip-flops",
    title: "Flip-flops and memory",
    keywords: ["flip flop", "flip-flop", "flipflop", "latch", "sequential logic", "state"],
    blurb: "How a circuit remembers one bit.",
    steps: [
      {
        title: "Combinational versus sequential",
        sentences: [
          "Combinational logic has no memory: its output depends only on the inputs right now.",
          "Sequential logic adds memory, so the output also depends on what happened before.",
        ],
      },
      {
        title: "A flip-flop stores one bit",
        sentences: [
          "A flip-flop is the smallest memory cell in digital logic, and it holds exactly one bit.",
          "It keeps its value until something tells it to change.",
        ],
      },
      {
        title: "Clocks decide when",
        sentences: [
          "Most flip-flops only change on a clock edge, either the rising edge or the falling edge.",
          "Between edges the stored value is stable, which is what makes synchronous circuits predictable.",
        ],
      },
      {
        title: "The common types",
        sentences: [
          "A D flip-flop copies its input to the output on the clock edge.",
          "A JK flip-flop can set, reset, hold or toggle, and a T flip-flop toggles every clock edge.",
        ],
      },
      {
        title: "State and feedback",
        sentences: [
          "Because a flip-flop remembers, circuits built from them are described by a state table instead of a truth table.",
          "The next state depends on the current state and the inputs, and that is the foundation of counters and registers.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What is the difference between combinational and sequential logic?",
        keywords: ["memory", "remember", "state", "previous", "past", "history"],
        hint: "One of them remembers.",
        modelAnswer: "Sequential logic has memory, so its output depends on past inputs as well as current ones.",
      },
      {
        prompt: "How much information does one flip-flop store?",
        keywords: ["one bit", "bit", "1 bit", "single bit"],
        hint: "The smallest unit.",
        modelAnswer: "One bit.",
      },
      {
        prompt: "When does a clocked D flip-flop change its output?",
        keywords: ["clock edge", "edge", "rising", "falling", "clock"],
        hint: "It happens at an instant, not all the time.",
        modelAnswer: "On the active clock edge, either rising or falling depending on the design.",
      },
    ],
  },
  {
    id: "recursion",
    title: "Recursion",
    keywords: ["recursion", "recursive", "base case"],
    blurb: "A function that calls itself, with a way to stop.",
    steps: [
      {
        title: "A function that calls itself",
        sentences: [
          "Recursion means a function solves a problem by calling itself on a smaller version of the same problem.",
          "The small version must really be smaller, or the function never finishes.",
        ],
      },
      {
        title: "The base case stops it",
        sentences: [
          "Every recursive function needs a base case: the smallest input it can answer directly, without calling itself.",
          "Without a base case you get infinite calls until the program crashes with a stack overflow.",
        ],
      },
      {
        title: "The recursive case shrinks the problem",
        sentences: [
          "The recursive case does one small piece of work and hands the rest to the next call.",
          "Each call gets closer to the base case, like counting down from ten to zero.",
        ],
      },
      {
        title: "The call stack",
        sentences: [
          "Each call waits for the call it made, so the computer keeps them stacked up until the base case returns.",
          "Then the answers come back in reverse order, which is why recursion can feel like it runs backwards.",
        ],
      },
      {
        title: "When recursion is the right tool",
        sentences: [
          "Recursion is clear for trees, nested structures, divide and conquer, and backtracking.",
          "It is a poor fit when the depth is huge, because every waiting call uses memory.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What happens if a recursive function has no base case?",
        keywords: ["infinite", "stack overflow", "crash", "never stop", "never ends", "overflow"],
        hint: "The calls keep stacking up.",
        modelAnswer: "It recurses forever until the call stack overflows and the program crashes.",
      },
      {
        prompt: "What does the base case do?",
        keywords: ["stop", "smallest", "directly", "end", "without calling"],
        hint: "It is the answer you already know.",
        modelAnswer: "It answers the smallest version of the problem directly, which stops the recursion.",
      },
      {
        prompt: "Name one kind of problem where recursion is a good fit.",
        keywords: ["tree", "trees", "nested", "divide", "backtracking", "graph", "fractal"],
        hint: "Think of structures that contain smaller copies of themselves.",
        modelAnswer: "Trees, nested structures, divide and conquer, or backtracking problems.",
      },
    ],
  },
  {
    id: "linked-lists",
    title: "Linked lists",
    keywords: ["linked list", "linked-list", "linkedlist", "node pointer"],
    blurb: "Nodes joined by pointers instead of sitting side by side.",
    steps: [
      {
        title: "Nodes and pointers",
        sentences: [
          "A linked list is a chain of nodes, and each node holds one value and a pointer to the next node.",
          "The last node points at nothing, which marks the end of the list.",
        ],
      },
      {
        title: "No fixed size",
        sentences: [
          "Unlike an array, a linked list does not need one block of memory, so it can grow and shrink freely.",
          "Inserting a node is just changing a couple of pointers.",
        ],
      },
      {
        title: "No jumping to the middle",
        sentences: [
          "To reach position k you must follow k pointers from the head, so random access is linear.",
          "That is the trade: cheap inserts, expensive lookups.",
        ],
      },
      {
        title: "Keeping the head safe",
        sentences: [
          "Most bugs come from losing the head pointer, because the rest of the list becomes unreachable.",
          "A common fix is a dummy head node, so every insertion and deletion looks the same.",
        ],
      },
      {
        title: "Where they are used",
        sentences: [
          "Linked lists shine when the data changes constantly and order matters, such as queues and adjacency lists.",
          "They are a poor choice when you mostly read by index.",
        ],
      },
    ],
    quiz: [
      {
        prompt: "What two things does each node in a linked list hold?",
        keywords: ["value", "data", "pointer", "next", "reference"],
        hint: "One is information, the other is a direction.",
        modelAnswer: "A value, and a pointer to the next node.",
      },
      {
        prompt: "Why is reaching the middle of a linked list slower than in an array?",
        keywords: ["follow", "pointer", "linear", "step", "no index", "sequential", "traverse"],
        hint: "There is no index to jump to.",
        modelAnswer: "Because you must follow pointers one by one from the head, which is linear time.",
      },
      {
        prompt: "What is a dummy head node for?",
        keywords: ["same", "simplify", "insert", "delete", "edge", "first", "head"],
        hint: "It removes a special case.",
        modelAnswer: "It makes insertion and deletion at the front look like every other case.",
      },
    ],
  },
];

/** Score library entries against free text; returns the best confident match. */
export function findCuratedTopic(input: string): CuratedTopic | null {
  const text = input.toLowerCase();
  let best: { topic: CuratedTopic; score: number } | null = null;

  for (const topic of LIBRARY) {
    let score = 0;
    for (const keyword of topic.keywords) {
      if (text.includes(keyword)) {
        score += keyword.split(" ").length * 2;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { topic, score };
    }
  }

  return best?.topic ?? null;
}

export function getCuratedTopic(id: string): CuratedTopic | undefined {
  return LIBRARY.find((topic) => topic.id === id);
}

export const SUGGESTIONS = [
  { label: "Bubble Sort", input: "Bubble sort" },
  { label: "Logic gates", input: "AND OR XOR NAND logic gates" },
  { label: "Truth tables", input: "Truth tables" },
  { label: "Karnaugh maps", input: "Karnaugh maps" },
  { label: "Binary numbers", input: "Binary numbers" },
  { label: "Big-O notation", input: "Big-O notation and complexity" },
  { label: "Flip-flops", input: "Flip-flops and sequential logic" },
  { label: "Recursion", input: "Recursion and base cases" },
];
