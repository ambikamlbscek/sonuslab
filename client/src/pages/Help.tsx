import { useState } from "react";
import { Link } from "wouter";
import ShortcutList from "@/components/ShortcutList";
import Tour from "@/components/Tour";
import { supportsVibration } from "@/lib/haptics";
import { speech } from "@/lib/speech";
import { useNarrate } from "@/hooks/useNarrate";

const QUICK_START = [
  {
    step: "1",
    title: "Bring something to study",
    body: "Type a topic like “Big-O notation”, paste a lecture's worth of notes, or hold Space and say it out loud.",
  },
  {
    step: "2",
    title: "Listen to one step",
    body: "SonusLab rewrites it as four or five short spoken steps and reads the first. Press Enter when you are ready for the next one.",
  },
  {
    step: "3",
    title: "Practise and check",
    body: "Try the lab for hands-on logic gates and bubble sort, then take the quick voice quiz to see what stuck.",
  },
];

const PROBLEMS = [
  {
    title: "The microphone does nothing",
    body: "Speech recognition needs Chrome or Edge, and Chrome also needs a connection for it. Type instead — everything else works the same. The first press also unlocks sound in the browser, so tap or press any key once.",
  },
  {
    title: "I can't hear any tones",
    body: "Check the tone volume in Settings, and make sure the browser tab is not muted. Sound starts after your first key press or tap, which browsers require.",
  },
  {
    title: "I don't feel the vibrations",
    body: supportsVibration()
      ? "This device reports a vibration motor. Phones need the page to be tapped once before they will buzz."
      : "This device has no vibration motor, so pulses arrive as a soft bass thump instead. On a phone you would feel them as well.",
  },
  {
    title: "There is too much on screen",
    body: "Press Shift and C together. The audio-only curtain hides everything and leaves three keys: Enter for the next step, Escape to stop the voice, Shift C to come back.",
  },
];

export default function HelpPage() {
  const [tourOpen, setTourOpen] = useState(false);
  const narrate = useNarrate();

  return (
    <div>
      <header>
        <p className="eyebrow">Help</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Nothing to memorise.</h1>
        <p className="mt-5 max-w-2xl text-[1.15rem] text-muted">
          Three keys cover almost everything: hold <span className="key">Space</span> to talk,{" "}
          <span className="key">Enter</span> for the next step, <span className="key">Esc</span> to
          stop the voice. The rest is here whenever you want it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setTourOpen(true)}
            disabled={tourOpen}
          >
            Take the one-minute tour
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              narrate(
                "Here is the short version. Hold space to talk in the tutor. Press Enter for the next step. Press Escape to stop the voice. Press H to hear the full list of shortcuts.",
              )
            }
          >
            Hear the short version
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              speech.cancel();
              narrate("Voice stopped.");
            }}
          >
            Stop the voice
          </button>
        </div>
      </header>

      <section className="mt-12" aria-labelledby="start-heading">
        <h2 id="start-heading" className="font-display text-xl font-semibold">
          Your first lesson, in three moves
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {QUICK_START.map((item) => (
            <li key={item.step} className="panel p-6">
              <p className="font-display text-sm text-amber" aria-hidden="true">
                {item.step}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-paper">{item.title}</h3>
              <p className="mt-2 text-[1rem] text-muted">{item.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tutor" className="btn">
            Start with a ready-made lesson
          </Link>
          <Link href="/lab" className="btn">
            Try the lab
          </Link>
        </div>
      </section>

      <section className="panel mt-10 p-6 sm:p-8" aria-labelledby="help-keys-heading">
        <h2 id="help-keys-heading" className="font-display text-xl font-semibold">
          Keyboard shortcuts
        </h2>
        <p className="mt-2 max-w-2xl text-[1rem] text-muted">
          Press <span className="key">H</span> on any page to hear this list spoken. Arrow keys
          choose and change controls in the lab.
        </p>
        <div className="mt-6">
          <ShortcutList />
        </div>
      </section>

      <section className="mt-10" aria-labelledby="problems-heading">
        <h2 id="problems-heading" className="font-display text-xl font-semibold">
          If something isn't working
        </h2>
        <dl className="mt-5 space-y-4">
          {PROBLEMS.map((problem) => (
            <div key={problem.title} className="rounded-2xl border border-hairline px-5 py-4">
              <dt className="font-display text-lg text-paper">{problem.title}</dt>
              <dd className="mt-1 text-[1rem] text-muted">{problem.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="panel mt-10 p-6 sm:p-8" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading" className="font-display text-xl font-semibold">
          Where your work lives
        </h2>
        <p className="mt-2 max-w-2xl text-[1rem] text-muted">
          Lessons, answers and settings stay in this browser's local storage. Nothing is uploaded and
          there is no account. Clearing site data, or switching to another device, starts you fresh —
          the Progress page shows what is saved and can reset it.
        </p>
      </section>

      {tourOpen && <Tour onClose={() => setTourOpen(false)} />}
    </div>
  );
}
