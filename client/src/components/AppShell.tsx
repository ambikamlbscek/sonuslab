import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BarChart3, CircleHelp, CircuitBoard, Home, Mic, Settings } from "lucide-react";
import { audio } from "@/lib/audio";
import { earcon } from "@/lib/feedback";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useAnnouncer } from "./announcer";
import { useKeyClicks } from "@/hooks/useKeyClicks";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tutor", label: "Tutor", icon: Mic },
  { href: "/lab", label: "Lab", icon: CircuitBoard },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/help", label: "Help", icon: CircleHelp },
];

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-xl" aria-label="SonusLab home">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
        <circle cx="17" cy="17" r="3.2" fill="#ffc46b" />
        <path d="M10 10a10 10 0 0 0 0 14" stroke="#ffc46b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M24 10a10 10 0 0 1 0 14" stroke="#ffc46b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M5 5a17 17 0 0 0 0 24" stroke="#e39b3f" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
        <path d="M29 5a17 17 0 0 1 0 24" stroke="#e39b3f" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
      </svg>
      <span className="hidden font-display text-lg font-semibold tracking-tight text-paper sm:inline">
        SonusLab
      </span>
    </Link>
  );
}

function RailNav() {
  const [location] = useLocation();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-30 flex items-center gap-0.5 overflow-x-auto border-b border-hairline bg-ink/95 px-2 py-2 backdrop-blur sm:gap-1 sm:px-4 sm:py-3 lg:fixed lg:inset-y-0 lg:left-0 lg:w-[6.5rem] lg:flex-col lg:items-stretch lg:overflow-visible lg:border-b-0 lg:border-r lg:px-0 lg:py-6"
    >
      <div className="mr-auto pl-1 lg:mr-0 lg:flex lg:justify-center lg:pl-0">
        <span className="lg:hidden">
          <Wordmark />
        </span>
        <span className="hidden lg:block">
          <Link href="/" aria-label="SonusLab home" className="block rounded-xl p-2">
            <svg width="38" height="38" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
              <circle cx="17" cy="17" r="3.2" fill="#ffc46b" />
              <path d="M10 10a10 10 0 0 0 0 14" stroke="#ffc46b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M24 10a10 10 0 0 1 0 14" stroke="#ffc46b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M5 5a17 17 0 0 0 0 24" stroke="#e39b3f" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
              <path d="M29 5a17 17 0 0 1 0 24" stroke="#e39b3f" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
            </svg>
          </Link>
        </span>
      </div>

      <ul className="flex items-center gap-1 lg:mt-10 lg:flex-col lg:gap-2 lg:px-3">
        {NAV.map((item) => {
          const active = item.href === "/" ? location === "/" : location.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href} className="lg:w-full">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-w-[3.05rem] flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors sm:min-w-[4.5rem] sm:gap-1 sm:px-2 sm:py-2 lg:w-full lg:py-3 ${
                  active ? "bg-amber/12 text-amber" : "text-muted hover:bg-amber/8 hover:text-paper"
                }`}
              >
                <Icon aria-hidden="true" size={20} strokeWidth={1.6} />
                <span className="font-display text-[0.6rem] uppercase tracking-[0.08em] sm:text-[0.7rem] sm:tracking-[0.12em]">
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="hidden lg:mt-auto lg:block lg:px-3" aria-hidden="true">
        <div className="rail-tick" />
        <div className="rail-tick mt-2" />
        <div className="rail-tick mt-2" />
      </div>
    </nav>
  );
}

function StatusConsole() {
  const { status } = useAnnouncer();
  const { settings } = useSettings();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-ink/92 backdrop-blur lg:pl-[6.5rem]"
      aria-hidden="true"
    >
      <div className="mx-auto flex max-w-4xl flex-wrap items-baseline gap-x-6 gap-y-2 px-5 py-4 sm:px-8">
        <p className="flex-1 basis-64 text-[1rem] leading-snug text-paper">
          <span className="eyebrow mr-3 text-[0.65rem]">Live</span>
          {status || "Ready. Press Space and hold to talk, or Tab through the controls."}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.85rem] text-muted">
          <span>
            <span className="key">Space</span> talk
          </span>
          <span>
            <span className="key">Enter</span> next
          </span>
          <span>
            <span className="key">Esc</span> stop
          </span>
          <span>
            <span className="key">Shift</span>+<span className="key">C</span> curtain
          </span>
          <span className="text-amber">{settings.rate.toFixed(2)}×</span>
        </p>
      </div>
    </div>
  );
}

function ScreenCurtain({ onExit }: { onExit: () => void }) {
  const { line, status, announce } = useAnnouncer();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const next = () => {
    earcon("navigate");
    window.dispatchEvent(new CustomEvent("sonuslab:next"));
  };

  const stop = () => {
    speech.cancel();
    earcon("listenEnd");
    announce("Speech stopped.", { assertive: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink px-6">
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="curtain-title"
        onKeyDown={(event) => {
          // Enter on the dialog itself advances; on a button, the browser
          // already activates it.
          const target = event.target as HTMLElement | null;
          if (event.key === "Enter" && !target?.closest?.("button, a")) {
            event.preventDefault();
            next();
          }
        }}
        className="w-full max-w-2xl rounded-panel border border-hairline bg-surface p-8 outline-none"
      >
        <p id="curtain-title" className="eyebrow">
          Audio-only curtain
        </p>
        <p className="mt-6 min-h-[6rem] text-[1.6rem] leading-snug text-paper">
          {line || "Nothing is playing right now. Open the tutor or the lab, then come back."}
        </p>
        {status ? <p className="mt-3 text-[1rem] text-muted">Last update: {status}</p> : null}
        <p className="mt-4 text-muted">
          Every visual is hidden. Voice commands still work, and so do these three keys.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={next}>
            Next step <span className="key">Enter</span>
          </button>
          <button type="button" className="btn" onClick={stop}>
            Stop speaking <span className="key">Esc</span>
          </button>
          <button type="button" className="btn btn-quiet" onClick={onExit}>
            Exit curtain <span className="key">Shift+C</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [, navigate] = useLocation();
  const { settings, update } = useSettings();
  const { announce, setLine } = useAnnouncer();
  const curtain = settings.curtain;
  const returnFocus = useRef<Element | null>(null);
  const [ready, setReady] = useState(false);

  useKeyClicks();

  // Browsers only allow audio after a gesture; the first key or tap unlocks it.
  useEffect(() => {
    const unlock = () => {
      audio.unlock();
      setReady(true);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Announce the page on every route change, with a soft navigation tick.
  useEffect(() => {
    const item = NAV.find((entry) => (entry.href === "/" ? location === "/" : location.startsWith(entry.href)));
    earcon("navigate");
    announce(`${item?.label ?? "Page"} opened.`, { assertive: false });
    setLine("");
  }, [location, announce, setLine]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));

      if (event.key === "Escape") {
        if (speech.isSpeaking) {
          speech.cancel();
          earcon("listenEnd");
          announce("Speech stopped.");
          event.preventDefault();
        }
        return;
      }

      if (event.shiftKey && (event.key === "C" || event.key === "c") && !typing) {
        event.preventDefault();
        const next = !settings.curtain;
        returnFocus.current = document.activeElement;
        update({ curtain: next });
        earcon(next ? "toggleOn" : "toggleOff");
        announce(
          next
            ? "Audio-only curtain on. Visuals hidden. Press Shift C to leave it."
            : "Curtain off. Visuals are back.",
          { assertive: true },
        );
        return;
      }

      // A modal (the tour, the curtain) owns the keyboard while it is open.
      const modalOpen = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
      if (typing || modalOpen || event.ctrlKey || event.metaKey || event.altKey) return;

      // 1 to 6 jump straight to a page, the way a radio dial has presets.
      if (!settings.curtain && event.key >= "1" && event.key <= "6" && event.key.length === 1) {
        const item = NAV[Number(event.key) - 1];
        if (item) {
          event.preventDefault();
          navigate(item.href);
        }
        return;
      }

      if (event.key === "h" || event.key === "H" || event.key === "?") {
        event.preventDefault();
        const text =
          "SonusLab shortcuts. In the tutor, hold space to talk, Enter for the next step, R to repeat a step, and Q for the quiz. Left and right arrows move between steps, up and down change the speed. In the lab, left and right choose a control and up and down change it. Escape stops speech anywhere. Shift C turns on the audio-only curtain. Press 1 to 6 to open Home, Tutor, Lab, Progress, Settings or Help. Press H to hear this again.";
        if (settings.narration === "screenreader" || !speech.supported) {
          announce(text, { assertive: true });
        } else {
          void speech.speak(text, {
            rate: settings.rate,
            pauseMs: 500,
            voiceURI: settings.voiceURI,
          });
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settings, update, announce, navigate]);

  useEffect(() => {
    if (!curtain && returnFocus.current instanceof HTMLElement) {
      returnFocus.current.focus();
      returnFocus.current = null;
    }
  }, [curtain]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <div className="min-h-screen lg:pl-[6.5rem]" inert={curtain || undefined}>
        <RailNav />
        <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-44 pt-8 outline-none sm:px-8 lg:pt-14">
          {children}
        </main>
      </div>

      {!curtain && <StatusConsole />}
      {curtain && (
        <ScreenCurtain
          onExit={() => {
            update({ curtain: false });
            earcon("toggleOff");
            announce("Curtain off. Visuals are back.", { assertive: true });
          }}
        />
      )}
      <span className="sr-only" data-audio-ready={ready ? "true" : "false"} />
    </>
  );
}
