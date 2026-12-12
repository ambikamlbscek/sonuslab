import { ChevronLeft, ChevronRight, MessageCircleQuestion, Repeat2, Square, X } from "lucide-react";
import type { Lesson } from "@/lib/content";

type StepReaderProps = {
  lesson: Lesson;
  index: number;
  speaking: boolean;
  onPrev: () => void;
  onNext: () => void;
  onRepeat: () => void;
  onStop: () => void;
  onQuiz: () => void;
  onNew: () => void;
};

export default function StepReader({
  lesson,
  index,
  speaking,
  onPrev,
  onNext,
  onRepeat,
  onStop,
  onQuiz,
  onNew,
}: StepReaderProps) {
  const step = lesson.steps[index];
  const total = lesson.steps.length;
  const isLast = index === total - 1;
  const sourceLabel =
    lesson.source === "library" ? "Curated lesson" : lesson.source === "notes" ? "From your notes" : "Study scaffold";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{sourceLabel}</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{lesson.topic}</h1>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onNew}>
          <X aria-hidden="true" size={16} />
          New topic
        </button>
      </div>

      <ol className="mt-8 flex items-center gap-2" aria-label={`Lesson progress: ${index + 1} of ${total}`}>
        {lesson.steps.map((item, itemIndex) => (
          <li key={item.id} className="flex-1">
            <span
              className={`block h-[3px] rounded-full ${
                itemIndex < index ? "bg-amber" : itemIndex === index ? "bg-amber" : "bg-hairline"
              }`}
              style={{ opacity: itemIndex <= index ? 1 : 0.35 }}
            />
            <span className="sr-only">
              {itemIndex < index ? "done" : itemIndex === index ? "current" : "not yet"} — {item.label}
            </span>
          </li>
        ))}
      </ol>

      <section
        className="panel mt-6 p-6 sm:p-10"
        aria-labelledby="step-heading"
        aria-live="off"
        aria-atomic="false"
      >
        <p className="eyebrow">
          {step.label} <span className="text-dim">·</span> {speaking ? "Reading now" : "Ready"}
        </p>
        <h2 id="step-heading" className="mt-4 text-3xl font-semibold sm:text-4xl">
          {step.title}
        </h2>
        <p key={`${lesson.id}-${index}`} className="fade-up mt-6 max-w-[38ch] text-[1.55rem] leading-[1.55] text-paper sm:max-w-[46ch] sm:text-[1.8rem]">
          {step.text}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <button type="button" className="btn" onClick={onPrev} disabled={index === 0}>
            <ChevronLeft aria-hidden="true" size={18} />
            Previous
          </button>
          <button type="button" className="btn btn-primary" onClick={onNext}>
            {isLast ? "Finish and quiz" : "Next step"}
            <ChevronRight aria-hidden="true" size={18} />
            <span className="key ml-1 border-ink/40 text-ink">Enter</span>
          </button>
          <button type="button" className="btn" onClick={onRepeat}>
            <Repeat2 aria-hidden="true" size={18} />
            Read again
          </button>
          {speaking ? (
            <button type="button" className="btn" onClick={onStop}>
              <Square aria-hidden="true" size={15} />
              Stop
              <span className="key">Esc</span>
            </button>
          ) : null}
          <button type="button" className="btn" onClick={onQuiz}>
            <MessageCircleQuestion aria-hidden="true" size={18} />
            Quick quiz
          </button>
        </div>
      </section>
    </div>
  );
}
