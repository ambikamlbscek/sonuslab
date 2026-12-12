import { useEffect, useRef, useState } from "react";
import { parseCommand } from "@/lib/commands";
import { earcon, signalFalse, signalTrue } from "@/lib/feedback";
import { GATES, describeState, evaluateGate, gateDescription, type Bit, type Gate } from "@/lib/gates";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useMic } from "@/hooks/useMic";
import { useAnnouncer } from "@/components/announcer";

type ControlIndex = 0 | 1 | 2;

const CONTROL_LABELS = ["Gate", "Input A", "Input B"];

export default function LogicGateLab() {
  const { settings } = useSettings();
  const { announce, setLine } = useAnnouncer();

  const [gate, setGate] = useState<Gate>("AND");
  const [a, setA] = useState<Bit>(1);
  const [b, setB] = useState<Bit>(0);
  const [focusIndex, setFocusIndex] = useState<ControlIndex>(0);
  const [interim, setInterim] = useState("");

  const refs = useRef<Array<HTMLButtonElement | null>>([null, null, null]);
  const hasFocused = useRef(false);
  const output = evaluateGate(gate, a, b);

  const { mic } = useMic({
    onInterim: (text) => setInterim(text),
    onFinal: (text) => {
      setInterim("");
      const command = parseCommand(text);
      if (!command) {
        announce(`I heard: ${text}. Try and, or, xor, nand, input A, input B, true or false.`);
        return;
      }
      if (command.type === "gate") setGate(command.gate);
      else if (command.type === "toggle") {
        if (command.input === "a") setA((value) => (value === 1 ? 0 : 1));
        else setB((value) => (value === 1 ? 0 : 1));
      } else if (command.type === "yes") {
        if (focusIndex === 2) setB(1);
        else setA(1);
      } else if (command.type === "no") {
        if (focusIndex === 2) setB(0);
        else setA(0);
      }
      else if (command.type === "help") {
        announce("Say a gate name to choose it, input A or input B to toggle, or true and false.");
      }
    },
    onError: (message) => announce(message),
  });

  // Announce and sonify every state change.
  useEffect(() => {
    const text = describeState(gate, a, b);
    announce(text);
    setLine(text);
    if (output === 1) signalTrue();
    else signalFalse();
  }, [gate, a, b, output, announce, setLine]);

  // Roving focus between the three controls.
  useEffect(() => {
    if (!hasFocused.current) {
      hasFocused.current = true;
      return;
    }
    refs.current[focusIndex]?.focus();
  }, [focusIndex]);

  useEffect(() => {
    if (settings.handsFree) mic.start({ continuous: true });
    else mic.stop();
    return () => mic.stop();
  }, [settings.handsFree, mic]);

  function moveFocus(delta: number) {
    setFocusIndex((current) => (((current + delta + 3) % 3) as ControlIndex));
    earcon("navigate");
  }

  function cycleGate(delta: number) {
    const index = GATES.indexOf(gate);
    const next = GATES[(index + delta + GATES.length) % GATES.length];
    setGate(next);
    earcon("step");
    if (settings.narration === "app" && speech.supported) {
      void speech.speak(`${next}. ${gateDescription(next)}`, {
        rate: settings.rate,
        pauseMs: 0,
        voiceURI: settings.voiceURI,
      });
    }
  }

  function toggleInput(which: "a" | "b", value?: Bit) {
    const setter = which === "a" ? setA : setB;
    setter((current) => value ?? (current === 1 ? 0 : 1));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true']")) return;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          moveFocus(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          moveFocus(1);
          break;
        case "ArrowUp":
        case "ArrowDown":
        case "Enter":
        case " ": {
          // On the gate group, Enter and Space belong to the radio itself.
          if (focusIndex === 0 && (event.key === "Enter" || event.key === " ")) return;
          event.preventDefault();
          const up = event.key === "ArrowUp" || event.key === "Enter" || event.key === " ";
          if (focusIndex === 0) cycleGate(up ? -1 : 1);
          else if (focusIndex === 1) toggleInput("a", event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? 0 : undefined);
          else toggleInput("b", event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? 0 : undefined);
          break;
        }
        case "1":
          event.preventDefault();
          toggleInput(focusIndex === 2 ? "b" : "a", 1);
          break;
        case "0":
          event.preventDefault();
          toggleInput(focusIndex === 2 ? "b" : "a", 0);
          break;
        case "s":
        case "S":
          event.preventDefault();
          narrateResult();
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function narrateResult() {
    const text = describeState(gate, a, b);
    if (settings.narration === "app" && speech.supported) {
      void speech.speak(text, { rate: settings.rate, pauseMs: 0, voiceURI: settings.voiceURI });
    } else {
      announce(text);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Logic gates</h2>
          <p className="mt-3 max-w-xl text-muted">
            Left and right arrows move between the gate and the two inputs. Up and down change the
            one you are on. Every change makes a sound: high and crisp for one, low and soft for zero.
          </p>
        </div>
        <button type="button" className="btn" onClick={narrateResult}>
          Speak the result
          <span className="key">S</span>
        </button>
      </div>

      <div className="panel mt-8 p-6 sm:p-8">
        <div role="radiogroup" aria-label="Gate" className="flex flex-wrap gap-2">
          {GATES.map((item) => (
            <button
              key={item}
              ref={(element) => {
                if (item === "AND") refs.current[0] = element;
              }}
              type="button"
              role="radio"
              aria-checked={gate === item}
              tabIndex={gate === item ? 0 : -1}
              onClick={() => {
                setGate(item);
                setFocusIndex(0);
              }}
              className={`btn ${gate === item ? "btn-primary" : ""}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {(["a", "b"] as const).map((which) => {
            const value = which === "a" ? a : b;
            const index = which === "a" ? 1 : 2;
            return (
              <div key={which}>
                <p className="font-display text-sm uppercase tracking-[0.14em] text-amber">
                  Input {which.toUpperCase()}
                </p>
                <button
                  ref={(element) => {
                    refs.current[index] = element;
                  }}
                  type="button"
                  aria-pressed={value === 1}
                  aria-label={`Input ${which.toUpperCase()} is ${value === 1 ? "one" : "zero"}. Toggle it.`}
                  onClick={() => {
                    toggleInput(which);
                    setFocusIndex(index as ControlIndex);
                  }}
                  className="mt-3 flex w-full items-center justify-between rounded-2xl border border-hairline bg-ink px-5 py-4 text-left"
                >
                  <span className="lab-value text-paper">{value}</span>
                  <span className="text-[0.95rem] text-muted">{value === 1 ? "true" : "false"}</span>
                </button>
              </div>
            );
          })}

          <div>
            <p className="font-display text-sm uppercase tracking-[0.14em] text-amber">Output</p>
            <div
              className={`mt-3 flex items-center justify-between rounded-2xl border px-5 py-4 ${
                output === 1 ? "border-amber bg-amber/10" : "border-hairline bg-raised"
              }`}
            >
              <span className="lab-value text-paper">{output}</span>
              <span className="text-[0.95rem] text-muted">{output === 1 ? "true" : "false"}</span>
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-2xl text-[1.05rem] text-muted">
          {gateDescription(gate)}
        </p>
        <p className="mt-2 text-[0.95rem] text-dim">
          Focus: {CONTROL_LABELS[focusIndex]}. {settings.handsFree ? "Hands-free listening is on." : "Hold Space to give a voice command."}
        </p>
        {interim ? <p className="mt-2 text-amber">“{interim}”</p> : null}
      </div>
    </div>
  );
}
