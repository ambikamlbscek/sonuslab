import { Loader2, Mic, Square } from "lucide-react";
import { SUGGESTIONS } from "@/lib/topics";

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  listening: boolean;
  interim: string;
  onToggleMic: () => void;
  micSupported: boolean;
  onSuggestion: (input: string) => void;
  building: boolean;
};

export default function Composer({
  value,
  onChange,
  onSubmit,
  listening,
  interim,
  onToggleMic,
  micSupported,
  onSuggestion,
  building,
}: ComposerProps) {
  return (
    <section className="panel mt-8 p-6 sm:p-8" aria-labelledby="composer-heading">
      <h2 id="composer-heading" className="font-display text-2xl font-semibold">
        What are we studying?
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        Name a topic like “Karnaugh maps”, or paste the dense notes from today's lecture. Either way
        you get four or five short steps, spoken one at a time.
      </p>

      <label htmlFor="topic-input" className="mt-8 block font-display text-sm uppercase tracking-[0.14em] text-amber">
        Topic or lecture notes
      </label>
      <textarea
        id="topic-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            onSubmit();
          }
        }}
        rows={5}
        aria-describedby="topic-help"
        placeholder="For example: bubble sort, or paste notes containing equations like x² ≤ 4 ∧ y ≠ 0…"
        className="mt-3 w-full resize-y rounded-2xl border border-hairline bg-ink px-5 py-4 text-paper placeholder:text-dim focus-visible:border-amber"
      />
      <p id="topic-help" className="mt-2 text-[1rem] text-muted">
        Symbols are converted to words before anything is spoken. Press{" "}
        <span className="key">Ctrl</span>+<span className="key">Enter</span> to build the lesson.
      </p>

      {listening && (
        <p className="mt-4 rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-paper" role="status">
          <span className="eyebrow mr-3 text-[0.65rem]">Listening</span>
          {interim || "Say your topic now…"}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={building}>
          {building ? <Loader2 aria-hidden="true" size={18} className="animate-spin" /> : null}
          {building ? "Building steps…" : "Build my lesson"}
        </button>
        <button
          type="button"
          className="btn"
          onClick={onToggleMic}
          aria-pressed={listening}
          disabled={!micSupported}
        >
          {listening ? <Square aria-hidden="true" size={16} /> : <Mic aria-hidden="true" size={18} />}
          {listening ? "Stop listening" : "Speak instead"}
        </button>
        <span className="text-[1rem] text-muted">
          or hold <span className="key">Space</span> anywhere on this page
        </span>
      </div>
      {!micSupported && (
        <p className="mt-3 text-[1rem] text-muted">
          This browser has no speech recognition, so typing is the way in here. Chrome and Edge work
          best.
        </p>
      )}

      <div className="mt-10 border-t border-hairline pt-6">
        <h3 className="font-display text-sm uppercase tracking-[0.14em] text-amber">Ready-made lessons</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <li key={suggestion.label}>
              <button type="button" className="btn" onClick={() => onSuggestion(suggestion.input)}>
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
