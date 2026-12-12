import { useEffect, useState } from "react";
import {
  bubbleStep,
  createBubbleState,
  describeArray,
  randomArray,
  shouldSwap,
  type BubbleState,
} from "@/lib/bubble";
import { parseCommand } from "@/lib/commands";
import { earcon, signalSwap, signalValue } from "@/lib/feedback";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useMic } from "@/hooks/useMic";
import { useAnnouncer } from "@/components/announcer";

export default function BubbleSortLab() {
  const { settings } = useSettings();
  const { announce, setLine } = useAnnouncer();

  const [state, setState] = useState<BubbleState>(() => createBubbleState());
  const [cursor, setCursor] = useState(0);
  const [history, setHistory] = useState<BubbleState[]>([]);
  const [pending, setPending] = useState(false);
  const [guided, setGuided] = useState(false);
  const [interim, setInterim] = useState("");
  const [lastMessage, setLastMessage] = useState("");

  const { mic } = useMic({
    onInterim: (text) => setInterim(text),
    onFinal: (text) => {
      setInterim("");
      const command = parseCommand(text);
      if (!command) {
        announce(`I heard: ${text}. Try compare, undo, shuffle or read the array.`);
        return;
      }
      if (command.type === "next" || command.type === "sort-step") step();
      else if (command.type === "sort-undo") undo();
      else if (command.type === "sort-shuffle") shuffle();
      else if (command.type === "sort-read") readArray();
      else if (command.type === "yes") answer(true);
      else if (command.type === "no") answer(false);
      else if (command.type === "stop") speech.cancel();
    },
    onError: (message) => announce(message),
  });

  useEffect(() => {
    if (settings.handsFree) mic.start({ continuous: true });
    else mic.stop();
    return () => mic.stop();
  }, [settings.handsFree, mic]);

  function applyResult(result: ReturnType<typeof bubbleStep>, prefix = "") {
    setHistory((items) => [...items, state].slice(-40));
    setState(result.state);
    setCursor(Math.min(result.state.i, result.state.array.length - 1));
    setPending(false);

    const message = prefix ? `${prefix} ${result.message}` : result.message;
    setLastMessage(message);
    announce(message);
    setLine(message);

    const compared = result.compared;
    if (compared) {
      signalValue(compared[0]);
      window.setTimeout(() => signalValue(compared[1]), 240);
      if (result.swapped) window.setTimeout(() => signalSwap(), 500);
    }
    if (result.finished) earcon("complete");
    else earcon("step");
  }

  function step() {
    if (state.sorted) {
      announce("The array is sorted. Press R to shuffle a new one.");
      earcon("complete");
      return;
    }
    if (guided) {
      ask();
      return;
    }
    applyResult(bubbleStep(state));
  }

  function ask() {
    const left = state.array[state.i];
    const right = state.array[state.i + 1];
    if (left === undefined || right === undefined) {
      applyResult(bubbleStep(state));
      return;
    }
    setPending(true);
    const question = `Compare ${left} and ${right}. Should they swap? Press Y for yes, or N for no.`;
    setLastMessage(question);
    announce(question);
    setLine(question);
    signalValue(left);
    window.setTimeout(() => signalValue(right), 240);
  }

  function answer(yes: boolean) {
    if (!pending) {
      announce("Press Enter first to start a comparison.");
      return;
    }
    const left = state.array[state.i];
    const right = state.array[state.i + 1];
    const correct = shouldSwap(left, right) === yes;
    const prefix = correct
      ? "Correct."
      : `Not quite. ${left} is ${left > right ? "larger" : "smaller"}, so they ${left > right ? "swap" : "stay put"}.`;
    if (correct) earcon("confirm");
    applyResult(bubbleStep(state), prefix);
  }

  function undo() {
    const previous = history[history.length - 1];
    if (!previous) {
      announce("Nothing to undo yet.");
      earcon("error");
      return;
    }
    setState(previous);
    setHistory((items) => items.slice(0, -1));
    setCursor(Math.min(previous.i, previous.array.length - 1));
    setPending(false);
    const message = `Undone. ${describeArray(previous.array)} Next comparison is at position ${previous.i + 1}.`;
    setLastMessage(message);
    announce(message);
    setLine(message);
    earcon("navigate");
  }

  function shuffle() {
    const array = randomArray(5);
    setState(createBubbleState(array));
    setHistory([]);
    setCursor(0);
    setPending(false);
    const message = `${describeArray(array)} Press Enter to compare the first pair.`;
    setLastMessage(message);
    announce(message);
    setLine(message);
    earcon("confirm");
  }

  function readArray() {
    const message = state.sorted
      ? `${describeArray(state.array)} Sorted after ${state.comparisons} comparisons and ${state.swaps} swaps.`
      : `${describeArray(state.array)} ${state.comparisons} comparisons, ${state.swaps} swaps so far. Next comparison is at position ${state.i + 1}.`;
    setLastMessage(message);
    announce(message);
    setLine(message);
  }

  function moveCursor(delta: number) {
    const next = Math.max(0, Math.min(state.array.length - 1, cursor + delta));
    if (next === cursor) {
      earcon("error");
      return;
    }
    setCursor(next);
    signalValue(state.array[next]);
    announce(`Position ${next + 1} holds ${state.array[next]}.`);
  }

  function speakState() {
    const text = lastMessage || describeArray(state.array);
    if (settings.narration === "app" && speech.supported) {
      void speech.speak(text, { rate: settings.rate, pauseMs: 0, voiceURI: settings.voiceURI });
    } else {
      announce(text);
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          moveCursor(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          moveCursor(1);
          break;
        case "ArrowUp":
        case "Enter":
          event.preventDefault();
          step();
          break;
        case "ArrowDown":
          event.preventDefault();
          undo();
          break;
        case "y":
        case "Y":
          answer(true);
          break;
        case "n":
        case "N":
          answer(false);
          break;
        case "r":
        case "R":
          shuffle();
          break;
        case "p":
        case "P":
          readArray();
          break;
        case "g":
        case "G":
          setGuided((value) => !value);
          earcon(guided ? "toggleOff" : "toggleOn");
          announce(guided ? "Guided practice off. Up arrow runs the step." : "Guided practice on. You decide each swap.");
          break;
        case "s":
        case "S":
          speakState();
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const sortedFrom = state.array.length - state.pass;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Bubble sort</h2>
          <p className="mt-3 max-w-xl text-muted">
            Five numbers, one comparison at a time. Each value has its own pitch, and every swap
            gives a double pulse you can feel.
          </p>
        </div>
        <button type="button" className="btn" onClick={speakState}>
          Speak the state
          <span className="key">S</span>
        </button>
      </div>

      <div className="panel mt-8 p-6 sm:p-8">
        <ol className="grid grid-cols-5 gap-2 sm:gap-3" aria-label={`Array: ${state.array.join(", ")}`}>
          {state.array.map((value, index) => (
            <li key={`${index}-${value}`}>
              <div
                className={`flex flex-col items-center justify-center rounded-2xl border py-5 transition-colors ${
                  index === cursor
                    ? "border-amber bg-amber/10"
                    : index >= sortedFrom
                      ? "border-mint/40 bg-mint/5"
                      : "border-hairline bg-ink"
                }`}
                aria-current={index === cursor ? "true" : undefined}
              >
                <span className="lab-value text-paper">{value}</span>
                <span className="mt-2 text-[0.8rem] uppercase tracking-[0.12em] text-dim">
                  {index === cursor ? "here" : index >= sortedFrom ? "sorted" : `pos ${index + 1}`}
                </span>
              </div>
            </li>
          ))}
        </ol>

        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-[0.8rem] uppercase tracking-[0.12em] text-dim">Pass</dt>
            <dd className="font-display text-2xl">{Math.min(state.pass + 1, state.array.length - 1)}</dd>
          </div>
          <div>
            <dt className="text-[0.8rem] uppercase tracking-[0.12em] text-dim">Comparisons</dt>
            <dd className="font-display text-2xl">{state.comparisons}</dd>
          </div>
          <div>
            <dt className="text-[0.8rem] uppercase tracking-[0.12em] text-dim">Swaps</dt>
            <dd className="font-display text-2xl">{state.swaps}</dd>
          </div>
          <div>
            <dt className="text-[0.8rem] uppercase tracking-[0.12em] text-dim">Status</dt>
            <dd className="font-display text-2xl">{state.sorted ? "sorted" : pending ? "your call" : "ready"}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={step}>
            {guided ? "Ask me" : "Next comparison"}
            <span className="key ml-1 border-ink/40 text-ink">↑</span>
          </button>
          <button type="button" className="btn" onClick={() => answer(true)} disabled={!pending}>
            Yes, swap <span className="key">Y</span>
          </button>
          <button type="button" className="btn" onClick={() => answer(false)} disabled={!pending}>
            No, leave it <span className="key">N</span>
          </button>
          <button type="button" className="btn" onClick={undo} disabled={history.length === 0}>
            Undo <span className="key">↓</span>
          </button>
          <button type="button" className="btn" onClick={shuffle}>
            New array <span className="key">R</span>
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={guided}
            onClick={() => {
              setGuided((value) => !value);
              earcon(guided ? "toggleOff" : "toggleOn");
              announce(guided ? "Guided practice off." : "Guided practice on. You decide each swap.");
            }}
          >
            Guided practice <span className="key">G</span>
          </button>
        </div>

        <p className="mt-6 text-[1rem] text-muted">
          Left and right arrows walk the array and play each value. Up runs a comparison, down undoes it.
        </p>
        {interim ? <p className="mt-2 text-amber">“{interim}”</p> : null}
      </div>
    </div>
  );
}
