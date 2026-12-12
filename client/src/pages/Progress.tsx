import { useEffect, useState } from "react";
import { Link } from "wouter";
import { earcon } from "@/lib/feedback";
import {
  progressSummary,
  resetAllProgress,
  resetLesson,
  useProgress,
} from "@/lib/progress";
import { useAnnouncer } from "@/components/announcer";
import { useNarrate } from "@/hooks/useNarrate";

export default function ProgressPage() {
  const progress = useProgress();
  const { announce } = useAnnouncer();
  const narrate = useNarrate();
  const [confirmReset, setConfirmReset] = useState(false);

  const lessons = Object.values(progress.lessons).sort((a, b) => b.updatedAt - a.updatedAt);
  const totalSteps = lessons.reduce((sum, lesson) => sum + lesson.totalSteps, 0);
  const doneSteps = lessons.reduce((sum, lesson) => sum + lesson.completedSteps, 0);
  const percent = totalSteps === 0 ? 0 : Math.round((doneSteps / totalSteps) * 100);

  useEffect(() => {
    announce(progressSummary(), { assertive: false });
  }, [announce]);

  return (
    <div>
      <header>
        <p className="eyebrow">Module 03 · Progress</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">What has stuck so far.</h1>
        <p className="mt-5 max-w-2xl text-[1.15rem] text-muted">
          Saved on this device only. No account, no upload, and nothing is ever graded.
        </p>
      </header>

      <section className="panel mt-8 p-6 sm:p-8" aria-labelledby="summary-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="summary-heading" className="font-display text-xl font-semibold">
            Overall
          </h2>
          <button
            type="button"
            className="btn btn-quiet !min-h-0 !py-1 text-[0.95rem]"
            onClick={() => {
              narrate(progressSummary());
              earcon("confirm");
            }}
          >
            Hear the summary
          </button>
        </div>

        <p className="mt-4 text-[1.1rem] text-paper">{progressSummary()}</p>

        <div
          className="mt-6 h-3 overflow-hidden rounded-full bg-raised"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent} percent of all steps completed`}
          aria-label="Overall step completion"
        >
          <div className="h-full rounded-full bg-amber transition-[width] duration-300" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-[0.95rem] text-muted">
          {doneSteps} of {totalSteps} steps heard across {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="lessons-heading">
        <h2 id="lessons-heading" className="font-display text-xl font-semibold">
          Lessons
        </h2>

        {lessons.length === 0 ? (
          <p className="mt-4 text-muted">
            No lessons yet.{" "}
            <Link href="/tutor" className="text-amber underline underline-offset-4">
              Build the first one
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {lessons.map((lesson) => {
              const lessonPercent = Math.round((lesson.completedSteps / lesson.totalSteps) * 100);
              return (
                <li key={lesson.id} className="rounded-2xl border border-hairline p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg text-paper">{lesson.topic}</h3>
                    <p className="text-[0.95rem] text-muted">
                      {lesson.completed ? "Finished" : `${lesson.completedSteps} of ${lesson.totalSteps} steps`}
                      {lesson.quizAsked > 0 ? ` · quiz ${lesson.quizStrong}/${lesson.quizAsked}` : ""}
                    </p>
                  </div>
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-raised"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={lessonPercent}
                    aria-label={`${lesson.topic} progress`}
                    aria-valuetext={`${lessonPercent} percent`}
                  >
                    <div className="h-full rounded-full bg-amber/80" style={{ width: `${lessonPercent}%` }} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/tutor?resume=${encodeURIComponent(lesson.id)}`} className="btn !min-h-0 !py-2 text-[0.95rem]">
                      {lesson.completed ? "Run it again" : "Resume"}
                    </Link>
                    <button
                      type="button"
                      className="btn btn-quiet !min-h-0 !py-2 text-[0.95rem]"
                      onClick={() => {
                        resetLesson(lesson.id);
                        earcon("toggleOff");
                        announce(`${lesson.topic} reset to step one.`);
                      }}
                    >
                      Restart lesson
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="panel mt-10 p-6" aria-labelledby="reset-heading">
        <h2 id="reset-heading" className="font-display text-lg font-semibold">
          Clear everything
        </h2>
        <p className="mt-2 text-[1rem] text-muted">
          Deletes every saved lesson, step position and quiz result on this device. Settings stay.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setConfirmReset(true);
              announce("Press confirm to delete all progress, or cancel.", { assertive: true });
            }}
            disabled={lessons.length === 0}
          >
            Reset all progress
          </button>
          {confirmReset ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  earcon("toggleOff");
                  announce("All progress deleted.", { assertive: true });
                }}
              >
                Yes, delete it all
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
