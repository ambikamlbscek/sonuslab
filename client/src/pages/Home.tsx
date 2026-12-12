import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import Tour from "@/components/Tour";
import { useProgress, progressSummary } from "@/lib/progress";
import { useSettings } from "@/lib/settings";
import { hasSeenWelcome, markWelcomed } from "@/lib/tour";
import { useNarrate } from "@/hooks/useNarrate";

const ZONES = [
  {
    href: "/tutor",
    number: "01",
    title: "Voice tutor",
    body: "Speak a topic or paste dense notes. Get four or five short steps, read one at a time, then a quick voice quiz.",
  },
  {
    href: "/lab",
    number: "02",
    title: "Audio-haptic lab",
    body: "Toggle logic gates and step through a bubble sort with arrow keys, hearing each value and feeling each swap.",
  },
  {
    href: "/progress",
    number: "03",
    title: "Progress",
    body: "Every lesson, step and quiz attempt, saved on this device. Reset anything at any time.",
  },
];

export default function HomePage() {
  const progress = useProgress();
  const { settings } = useSettings();
  const narrate = useNarrate();
  const [tourOpen, setTourOpen] = useState(false);
  const [welcomed, setWelcomed] = useState(() => hasSeenWelcome());
  const recent = Object.values(progress.lessons)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 3);

  return (
    <div>
      <header>
        <p className="eyebrow">SonusLab · Audio-first study lab</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
          Study by ear, one step at a time.
        </h1>
        <p className="mt-6 max-w-2xl text-[1.15rem] text-muted">
          Built for blind and neurodivergent students in technical courses. No diagrams to decode,
          no wall of speech to survive. Just the next idea, spoken calmly, whenever you press Enter.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/tutor" className="btn btn-primary">
            Open the voice tutor
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
          <Link href="/lab" className="btn">
            Try the lab
          </Link>
          {welcomed && (
            <button type="button" className="btn" onClick={() => setTourOpen(true)} disabled={tourOpen}>
              Take the one-minute tour
            </button>
          )}
        </div>
        <p className="mt-5 text-[1rem] text-muted">
          New to all this?{" "}
          <Link href="/help" className="text-amber underline underline-offset-4">
            The help page
          </Link>{" "}
          has a three-step start and every shortcut. Press <span className="key">H</span> to hear
          them. Nothing here needs a mouse.
        </p>
      </header>

      {!welcomed && (
        <section className="panel mt-10 p-6 sm:p-8" aria-labelledby="welcome-heading">
          <p className="eyebrow">First time here</p>
          <h2 id="welcome-heading" className="mt-3 font-display text-2xl font-semibold">
            Want a quick walk through?
          </h2>
          <p className="mt-2 max-w-2xl text-[1.05rem] text-muted">
            One minute, five stops, spoken aloud: the tutor, the lab, the audio-only curtain and the
            three keys that do most of the work. You can stop at any point.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => setTourOpen(true)}>
              Take the tour
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                markWelcomed();
                setWelcomed(true);
              }}
            >
              Skip for now
            </button>
          </div>
        </section>
      )}

      <section className="mt-14 border-t border-hairline" aria-labelledby="zones-heading">
        <h2 id="zones-heading" className="sr-only">
          Sections
        </h2>
        <ul>
          {ZONES.map((zone) => (
            <li key={zone.href} className="border-b border-hairline">
              <Link
                href={zone.href}
                onMouseEnter={() => undefined}
                className="group flex items-start gap-5 py-7 sm:gap-8"
              >
                <span className="pt-1 font-display text-sm text-amber" aria-hidden="true">
                  {zone.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-3 font-display text-2xl font-semibold text-paper group-hover:text-amber sm:text-3xl">
                    {zone.title}
                    <ArrowRight aria-hidden="true" size={20} className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-2 block max-w-2xl text-[1.05rem] text-muted">{zone.body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="resume-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="resume-heading" className="font-display text-xl font-semibold">
            Pick up where you left off
          </h2>
          <button
            type="button"
            className="btn btn-quiet !min-h-0 !py-1 text-[0.95rem]"
            onClick={() => narrate(progressSummary())}
          >
            Hear my progress
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="mt-4 max-w-2xl text-muted">
            Nothing saved yet. Start with{" "}
            <Link href="/tutor" className="text-amber underline underline-offset-4">
              a ready-made lesson
            </Link>{" "}
            such as Karnaugh maps or Bubble Sort.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {recent.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/tutor?resume=${encodeURIComponent(lesson.id)}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline px-5 py-4 hover:border-hairline-strong"
                >
                  <span className="font-display text-lg text-paper">{lesson.topic}</span>
                  <span className="text-[0.95rem] text-muted">
                    {lesson.completed ? "Finished" : `${lesson.completedSteps} of ${lesson.totalSteps} steps`}
                    {lesson.quizAsked > 0 ? ` · ${lesson.quizStrong}/${lesson.quizAsked} strong` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel mt-12 p-6 sm:p-8" aria-labelledby="how-heading">
        <h2 id="how-heading" className="font-display text-xl font-semibold">
          How it behaves
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-display text-amber">One idea at a time</p>
            <p className="mt-1 text-[1rem] text-muted">
              Narration stops at the end of each step. Nothing continues until you ask it to.
            </p>
          </div>
          <div>
            <p className="font-display text-amber">Two seconds of silence</p>
            <p className="mt-1 text-[1rem] text-muted">
              A pause sits between sentences, so an idea has time to land before the next one.
            </p>
          </div>
          <div>
            <p className="font-display text-amber">Sound before pixels</p>
            <p className="mt-1 text-[1rem] text-muted">
              Every state has a tone, a pulse or a spoken line.{" "}
              {settings.narration === "screenreader"
                ? "Your screen reader is doing the talking."
                : "SonusLab speaks with its own voice."}
            </p>
          </div>
        </div>
      </section>

      {tourOpen && (
        <Tour
          onClose={() => {
            setTourOpen(false);
            setWelcomed(true);
          }}
        />
      )}
    </div>
  );
}
