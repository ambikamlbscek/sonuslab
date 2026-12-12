import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Link } from "wouter";
import { earcon } from "@/lib/feedback";
import { speech } from "@/lib/speech";
import { TOUR, markWelcomed } from "@/lib/tour";
import { useNarrate } from "@/hooks/useNarrate";

type TourProps = {
  onClose: () => void;
};

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

/**
 * A small modal that walks through the tour one stop at a time. It follows the
 * same rules as the rest of the app: one line spoken at a time, Enter moves on,
 * Escape leaves and silences the voice.
 */
export default function Tour({ onClose }: TourProps) {
  const [index, setIndex] = useState(0);
  const narrate = useNarrate();
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const step = TOUR[index];
  const last = index === TOUR.length - 1;

  useEffect(() => {
    returnFocus.current = document.activeElement;
    panelRef.current?.focus();
    narrate(TOUR[0].spoken);
    return () => {
      speech.cancel();
      if (returnFocus.current instanceof HTMLElement) returnFocus.current.focus();
    };
    // The tour always starts at the first stop when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (index > 0) narrate(step.spoken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function close() {
    markWelcomed();
    speech.cancel();
    onClose();
  }

  function next() {
    earcon("step");
    if (last) {
      markWelcomed();
      speech.cancel();
      onClose();
      return;
    }
    setIndex((current) => current + 1);
  }

  function back() {
    if (index === 0) return;
    earcon("navigate");
    setIndex((current) => current - 1);
  }

  function stopVoice() {
    speech.cancel();
    earcon("listenEnd");
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    // Enter on the dialog itself moves on; on a real button or link, the
    // browser's own activation already does the right thing.
    const target = event.target as HTMLElement | null;
    const onControl = Boolean(target?.closest?.("button, a"));
    if (event.key === "Enter" && !onControl) {
      event.preventDefault();
      next();
      return;
    }
    if (event.key === "ArrowRight" && !onControl) {
      event.preventDefault();
      next();
      return;
    }
    if (event.key === "ArrowLeft" && !onControl) {
      event.preventDefault();
      back();
      return;
    }

    if (event.key === "Tab" && panelRef.current) {
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => !element.hasAttribute("disabled"),
      );
      if (items.length === 0) return;
      const first = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/95 px-4 py-8 backdrop-blur">
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        onKeyDown={onKeyDown}
        className="w-full max-w-2xl rounded-panel border border-hairline bg-surface p-6 outline-none sm:p-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="eyebrow">Guided tour</p>
          <p className="text-[0.95rem] text-muted" aria-hidden="true">
            {index + 1} of {TOUR.length}
          </p>
        </div>

        <h2 id="tour-title" className="mt-5 text-3xl font-semibold">
          {step.title}
        </h2>
        <p id="tour-body" className="mt-4 min-h-[4.5rem] text-[1.15rem] leading-relaxed text-paper">
          {step.body}
        </p>
        <p className="mt-3 text-[1rem] text-muted">
          <span className="key">Enter</span> next · <span className="key">Esc</span> leave the tour
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={next}>
            {last ? "Finish the tour" : "Next"} <span className="key">Enter</span>
          </button>
          {index > 0 && (
            <button type="button" className="btn" onClick={back}>
              Back
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={stopVoice}>
            Stop the voice
          </button>
          <button type="button" className="btn btn-quiet" onClick={close}>
            {last ? "Close" : "Skip the tour"}
          </button>
        </div>

        {last && (
          <div className="mt-8 border-t border-hairline pt-6">
            <p className="font-display text-sm uppercase tracking-[0.14em] text-amber">Start here</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/tutor" className="btn" onClick={close}>
                Open the voice tutor
              </Link>
              <Link href="/lab" className="btn" onClick={close}>
                Open the lab
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
