import { useEffect, useState } from "react";
import { Ear, Vibrate } from "lucide-react";
import { earcon, signalFalse, signalTrue } from "@/lib/feedback";
import { supportsVibration } from "@/lib/haptics";
import { useSettings } from "@/lib/settings";
import { useAnnouncer } from "@/components/announcer";
import LogicGateLab from "@/components/lab/LogicGateLab";
import BubbleSortLab from "@/components/lab/BubbleSortLab";

type LabMode = "gates" | "sort";

export default function LabPage() {
  const { settings, update } = useSettings();
  const { announce } = useAnnouncer();
  const [mode, setMode] = useState<LabMode>("gates");

  useEffect(() => {
    announce(
      mode === "gates"
        ? "Logic gate lab. Left and right choose a control, up and down change it."
        : "Bubble sort lab. Left and right walk the array, up runs a comparison.",
      { assertive: false },
    );
  }, [mode, announce]);

  return (
    <div>
      <header>
        <p className="eyebrow">Module 02 · Audio-haptic lab</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Feel the logic.</h1>
        <p className="mt-5 max-w-2xl text-[1.15rem] text-muted">
          No diagrams, no clutter. Every state has a pitch you can hear and a pulse you can feel,
          and the whole lab runs from four arrow keys.
        </p>
      </header>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Lab mode" className="flex gap-2">
          <button
            type="button"
            className="btn"
            aria-pressed={mode === "gates"}
            onClick={() => {
              setMode("gates");
              earcon("toggleOn");
            }}
          >
            Logic gates
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={mode === "sort"}
            onClick={() => {
              setMode("sort");
              earcon("toggleOn");
            }}
          >
            Bubble sort
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-[1rem]">
          <input
            type="checkbox"
            checked={settings.handsFree}
            onChange={(event) => {
              update({ handsFree: event.target.checked });
              earcon(event.target.checked ? "toggleOn" : "toggleOff");
              announce(
                event.target.checked
                  ? "Hands-free on. Say and, or, xor, nand, true, false, compare, undo or shuffle."
                  : "Hands-free off.",
              );
            }}
            className="size-5 accent-[#ffc46b]"
          />
          Hands-free voice
        </label>
      </div>

      <div className="mt-6">{mode === "gates" ? <LogicGateLab /> : <BubbleSortLab />}</div>

      <section className="panel mt-8 p-6 sm:p-8" aria-labelledby="legend-heading">
        <h2 id="legend-heading" className="font-display text-xl font-semibold">
          The same three signals everywhere
        </h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-3">
          <li>
            <p className="flex items-center gap-2 font-display text-amber">
              <Ear aria-hidden="true" size={18} /> One, true, active
            </p>
            <p className="mt-1 text-[1rem] text-muted">
              A crisp high tone, plus a double pulse: <span className="key">100 · 50 · 100</span>
            </p>
            <button
              type="button"
              className="btn btn-quiet mt-3 !min-h-0 !py-1"
              onClick={() => signalTrue()}
            >
              Play the one signal
            </button>
          </li>
          <li>
            <p className="flex items-center gap-2 font-display text-amber">
              <Ear aria-hidden="true" size={18} /> Zero, false, inactive
            </p>
            <p className="mt-1 text-[1rem] text-muted">
              A soft low tone, plus one gentle pulse: <span className="key">120</span>
            </p>
            <button
              type="button"
              className="btn btn-quiet mt-3 !min-h-0 !py-1"
              onClick={() => signalFalse()}
            >
              Play the zero signal
            </button>
          </li>
          <li>
            <p className="flex items-center gap-2 font-display text-amber">
              <Vibrate aria-hidden="true" size={18} /> No vibration motor
            </p>
            <p className="mt-1 text-[1rem] text-muted">
              {supportsVibration()
                ? "This device can vibrate, so pulses go to the motor and the bass thump stays quiet."
                : "This device has no vibration motor, so every pulse becomes a Web Audio bass thump instead."}
            </p>
          </li>
        </ul>
      </section>
    </div>
  );
}
