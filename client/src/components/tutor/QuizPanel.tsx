import { Mic, RotateCcw, Send, Volume2 } from "lucide-react";
import type { Evaluation, QuizQuestion } from "@/lib/content";

type QuizPanelProps = {
  question: QuizQuestion;
  index: number;
  total: number;
  phase: "asking" | "listening" | "feedback" | "done";
  evaluation: Evaluation | null;
  answer: string;
  onAnswerChange: (value: string) => void;
  onSubmit: () => void;
  onListen: () => void;
  onRepeatQuestion: () => void;
  listening: boolean;
  interim: string;
  micError: string;
  strongCount: number;
  onNext: () => void;
  onExit: () => void;
};

export default function QuizPanel({
  question,
  index,
  total,
  phase,
  evaluation,
  answer,
  onAnswerChange,
  onSubmit,
  onListen,
  onRepeatQuestion,
  listening,
  interim,
  micError,
  strongCount,
  onNext,
  onExit,
}: QuizPanelProps) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Quick voice quiz</p>
          <h1 className="mt-3 text-4xl font-semibold">Question {index + 1} of {total}</h1>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onExit}>
          Back to the steps
        </button>
      </div>

      <section className="panel mt-8 p-6 sm:p-10" aria-labelledby="quiz-question">
        <p id="quiz-question" className="max-w-[42ch] text-[1.6rem] leading-snug sm:text-[1.9rem]">
          {question.prompt}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <div className="mic-rings !h-24 !w-24" data-listening={listening}>
            <span className="ring" aria-hidden="true" />
            <span className="ring" aria-hidden="true" />
            <span className="ring" aria-hidden="true" />
            <span className="mic-core !h-16 !w-16 !text-[0.7rem]" data-listening={listening}>
              {listening ? "Live" : "Mic"}
            </span>
          </div>
          <div className="flex-1 basis-64">
            <p aria-live="polite" className="text-paper">
              {phase === "listening"
                ? interim || "Listening… say your answer."
                : phase === "feedback"
                  ? "Answer scored. Press Enter for the next question."
                  : phase === "done"
                    ? "That is the whole quiz."
                    : "Press L to answer by voice, or type below."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn" onClick={onListen} disabled={listening}>
                <Mic aria-hidden="true" size={17} />
                {listening ? "Listening…" : "Answer by voice"}
                <span className="key">L</span>
              </button>
              <button type="button" className="btn" onClick={onSubmit} disabled={!answer.trim()}>
                <Send aria-hidden="true" size={17} />
                Check my answer
              </button>
            </div>
          </div>
        </div>

        {micError ? (
          <p className="mt-4 rounded-xl border border-hairline-strong px-4 py-3 text-[1rem] text-muted" role="status">
            {micError}
          </p>
        ) : null}

        <form
          className="mt-8"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <label htmlFor="quiz-answer" className="block font-display text-sm uppercase tracking-[0.14em] text-amber">
            Your answer
          </label>
          <textarea
            id="quiz-answer"
            value={answer}
            onChange={(event) => onAnswerChange(event.target.value)}
            rows={3}
            className="mt-3 w-full resize-y rounded-2xl border border-hairline bg-ink px-5 py-4 text-paper placeholder:text-dim focus-visible:border-amber"
            placeholder="Type here if you would rather not speak."
            aria-describedby="quiz-answer-help"
          />
          <p id="quiz-answer-help" className="mt-2 text-[1rem] text-muted">
            There is no penalty for a wrong answer. A miss just replays the idea.
          </p>
        </form>

        {evaluation ? (
          <div
            className={`mt-8 rounded-2xl border px-6 py-5 ${
              evaluation.verdict === "strong"
                ? "border-mint/50 bg-mint/10"
                : evaluation.verdict === "partial"
                  ? "border-amber/50 bg-amber/10"
                  : "border-hairline-strong bg-raised"
            }`}
            role="status"
            aria-live="assertive"
          >
            <p className="eyebrow text-paper">
              {evaluation.verdict === "strong"
                ? "Strong answer"
                : evaluation.verdict === "partial"
                  ? "Good start"
                  : "Keep going"}
            </p>
            <p className="mt-3 text-[1.2rem] leading-snug">{evaluation.feedback}</p>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
          <button type="button" className="btn btn-primary" onClick={onNext}>
            {index + 1 >= total ? "Finish quiz" : "Next question"}
            <span className="key ml-1 border-ink/40 text-ink">Enter</span>
          </button>
          <button type="button" className="btn" onClick={onRepeatQuestion}>
            <Volume2 aria-hidden="true" size={16} />
            Hear the question again
          </button>
          <button type="button" className="btn" onClick={onListen} disabled={listening}>
            <RotateCcw aria-hidden="true" size={16} />
            Answer again by voice
          </button>
          <p className="text-[1rem] text-muted">
            {strongCount} strong {strongCount === 1 ? "answer" : "answers"} so far.
          </p>
        </div>
      </section>
    </div>
  );
}
