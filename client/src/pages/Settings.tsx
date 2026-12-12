import { useEffect, useState } from "react";
import { audio } from "@/lib/audio";
import { earcon, signalTrue } from "@/lib/feedback";
import { supportsVibration } from "@/lib/haptics";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useAnnouncer } from "@/components/announcer";

export default function SettingsPage() {
  const { settings, update, setRate, reset } = useSettings();
  const { announce } = useAnnouncer();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(speech.getVoices());

  useEffect(() => {
    const load = () => setVoices(speech.getVoices());
    load();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", load);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
    }
  }, []);

  function preview(text = "One step at a time. Press Enter when you are ready.") {
    if (settings.narration === "screenreader" || !speech.supported) {
      announce(text, { assertive: true });
      return;
    }
    void speech.speak(text, { rate: settings.rate, pauseMs: settings.pauseMs, voiceURI: settings.voiceURI });
  }

  return (
    <div>
      <header>
        <p className="eyebrow">Settings</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Tune it to your ears.</h1>
        <p className="mt-5 max-w-2xl text-[1.15rem] text-muted">
          Changes save immediately on this device and apply everywhere in SonusLab.
        </p>
      </header>

      <section className="panel mt-8 p-6 sm:p-8" aria-labelledby="speech-heading">
        <h2 id="speech-heading" className="font-display text-xl font-semibold">
          Speech
        </h2>

        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="settings-rate" className="font-display text-sm uppercase tracking-[0.14em] text-amber">
              Speech rate
            </label>
            <output htmlFor="settings-rate" className="font-display text-2xl">
              {settings.rate.toFixed(2)}×
            </output>
          </div>
          <input
            id="settings-rate"
            type="range"
            min={0.75}
            max={1.75}
            step={0.25}
            value={settings.rate}
            onChange={(event) => setRate(Number(event.target.value))}
            onMouseUp={() => preview()}
            onTouchEnd={() => preview()}
            aria-valuetext={`${settings.rate.toFixed(2)} times normal speed`}
            className="mt-3 w-full"
          />
        </div>

        <fieldset className="mt-8">
          <legend className="font-display text-sm uppercase tracking-[0.14em] text-amber">Who reads the lesson</legend>
          <div className="mt-3 space-y-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="radio"
                name="narration"
                checked={settings.narration === "app"}
                onChange={() => {
                  update({ narration: "app" });
                  earcon("toggleOn");
                  announce("SonusLab voice will read the lessons.", { assertive: true });
                }}
                className="mt-1 size-5 accent-[#ffc46b]"
              />
              <span>
                <span className="block text-paper">SonusLab voice</span>
                <span className="block text-[1rem] text-muted">The built-in narrator, with two-second pauses.</span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="radio"
                name="narration"
                checked={settings.narration === "screenreader"}
                onChange={() => {
                  speech.cancel();
                  update({ narration: "screenreader" });
                  earcon("toggleOn");
                  announce("Your screen reader will read the lessons. SonusLab voice is muted.", { assertive: true });
                }}
                className="mt-1 size-5 accent-[#ffc46b]"
              />
              <span>
                <span className="block text-paper">My screen reader</span>
                <span className="block text-[1rem] text-muted">
                  Step text goes to a live region instead, so nothing is spoken twice.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="voice" className="font-display text-sm uppercase tracking-[0.14em] text-amber">
            Voice
          </label>
          <select
            id="voice"
            value={settings.voiceURI ?? ""}
            onChange={(event) => {
              update({ voiceURI: event.target.value || null });
              earcon("step");
            }}
            disabled={settings.narration === "screenreader"}
            className="mt-3 w-full rounded-xl border border-hairline bg-ink px-4 py-3 text-paper disabled:opacity-50"
          >
            <option value="">System default</option>
            {voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          {voices.length === 0 ? (
            <p className="mt-2 text-[0.95rem] text-muted">
              No English voices have loaded yet. The system default will be used.
            </p>
          ) : null}
        </div>

        <label className="mt-6 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={settings.pauseMs > 0}
            onChange={(event) => update({ pauseMs: event.target.checked ? 2000 : 0 })}
            className="size-5 accent-[#ffc46b]"
          />
          Two-second comprehension pause between sentences
        </label>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => preview()}>
            Preview the voice
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              speech.cancel();
              announce("Speech stopped.");
            }}
          >
            Stop speaking
          </button>
        </div>
      </section>

      <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="sound-heading">
        <h2 id="sound-heading" className="font-display text-xl font-semibold">
          Sound and touch
        </h2>

        <div className="mt-6 flex items-baseline justify-between gap-4">
          <label htmlFor="volume" className="font-display text-sm uppercase tracking-[0.14em] text-amber">
            Tone volume
          </label>
          <output htmlFor="volume" className="font-display text-2xl">
            {Math.round(settings.volume * 100)}%
          </output>
        </div>
        <input
          id="volume"
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={settings.volume}
          onChange={(event) => update({ volume: Number(event.target.value) })}
          onMouseUp={() => signalTrue()}
          onTouchEnd={() => signalTrue()}
          className="mt-3 w-full"
        />

        <div className="mt-8 space-y-3">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={settings.earcons}
              onChange={(event) => {
                update({ earcons: event.target.checked });
                if (event.target.checked) earcon("confirm");
              }}
              className="mt-1 size-5 accent-[#ffc46b]"
            />
            <span>
              <span className="block text-paper">Earcons</span>
              <span className="block text-[1rem] text-muted">
                Short chimes for listening, processing, navigation and confirmation.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={settings.haptics}
              onChange={(event) => update({ haptics: event.target.checked })}
              className="mt-1 size-5 accent-[#ffc46b]"
            />
            <span>
              <span className="block text-paper">Vibration</span>
              <span className="block text-[1rem] text-muted">
                {supportsVibration()
                  ? "Pulses go to the vibration motor when it is available."
                  : "No vibration motor here, so pulses become a bass thump in the speakers."}
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={settings.handsFree}
              onChange={(event) => update({ handsFree: event.target.checked })}
              className="mt-1 size-5 accent-[#ffc46b]"
            />
            <span>
              <span className="block text-paper">Hands-free voice commands</span>
              <span className="block text-[1rem] text-muted">
                Keeps the microphone open in the tutor and lab, listening for “next”, “repeat” or “stop”.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={settings.keyClicks}
              onChange={(event) => {
                update({ keyClicks: event.target.checked });
                if (event.target.checked) {
                  earcon("toggleOn");
                  audio.keyClick("char");
                }
              }}
              className="mt-1 size-5 accent-[#ffc46b]"
            />
            <span>
              <span className="block text-paper">Key clicks while typing</span>
              <span className="block text-[1rem] text-muted">
                A soft click for every character, a lower thunk for the space bar, a falling note for
                backspace and a small chime for Enter. It tells you the box has focus and the key landed,
                without waiting for a screen reader to spell it out.
              </span>
            </span>
          </label>
        </div>

        <div className="mt-8">
          <label htmlFor="typing-test" className="font-display text-sm uppercase tracking-[0.14em] text-amber">
            Try it here
          </label>
          <input
            id="typing-test"
            type="text"
            placeholder="Type a few words and listen…"
            aria-describedby="typing-test-help"
            className="mt-3 w-full rounded-2xl border border-hairline bg-ink px-5 py-4 text-paper placeholder:text-dim focus-visible:border-amber"
          />
          <p id="typing-test-help" className="mt-2 text-[1rem] text-muted">
            Clicks only play while key clicks are on. Nothing you type here is saved.
          </p>
        </div>
      </section>

      <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="visual-heading">
        <h2 id="visual-heading" className="font-display text-xl font-semibold">
          Visual comfort
        </h2>
        <p className="mt-2 max-w-2xl text-[1rem] text-muted">
          The audio-only curtain hides every visual and leaves a single high-contrast line with three
          controls. It is for anyone who finds the screen itself distracting.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn"
            aria-pressed={settings.curtain}
            onClick={() => {
              update({ curtain: !settings.curtain });
              earcon(settings.curtain ? "toggleOff" : "toggleOn");
              announce(settings.curtain ? "Curtain off. Visuals are back." : "Audio-only curtain on.");
            }}
          >
            {settings.curtain ? "Curtain is on" : "Turn on the audio-only curtain"}
          </button>
          <span className="text-[0.95rem] text-muted">
            or press <span className="key">Shift</span>+<span className="key">C</span> anywhere
          </span>
        </div>
      </section>

      <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="keys-heading">
        <h2 id="keys-heading" className="font-display text-xl font-semibold">
          Keyboard shortcuts
        </h2>
        <p className="mt-2 max-w-2xl text-[1rem] text-muted">
          Every control works without a mouse. Press <span className="key">H</span> anywhere to hear this
          list spoken.
        </p>
        <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {[
            [["Space"], "Hold to talk in the tutor"],
            [["Enter"], "Next step, or confirm an answer"],
            [["Esc"], "Stop speech immediately"],
            [["←", "→"], "Previous or next step"],
            [["↑", "↓"], "Speech rate up or down"],
            [["R"], "Repeat the current step"],
            [["Q"], "Start the quick voice quiz"],
            [["L"], "Listen for a spoken answer"],
            [["S"], "Speak the lab result"],
            [["1", "2", "3", "4", "5"], "Home, Tutor, Lab, Progress, Settings"],
            [["Shift", "C"], "Audio-only curtain"],
            [["H"], "Hear this list spoken"],
          ].map(([keys, label]) => (
            <div key={label as string} className="flex flex-wrap items-baseline gap-2">
              <dt className="flex gap-1">
                {(keys as string[]).map((key) => (
                  <span key={key} className="key">
                    {key}
                  </span>
                ))}
              </dt>
              <dd className="text-[1rem] text-paper">{label as string}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="panel mt-6 p-6" aria-labelledby="reset-settings-heading">
        <h2 id="reset-settings-heading" className="font-display text-lg font-semibold">
          Back to defaults
        </h2>
        <p className="mt-2 text-[1rem] text-muted">
          Restores the original rate, pauses, narration and sound settings. Saved lessons are not touched.
        </p>
        <button
          type="button"
          className="btn mt-4"
          onClick={() => {
            reset();
            earcon("toggleOff");
            announce("Settings restored to defaults.", { assertive: true });
          }}
        >
          Restore default settings
        </button>
      </section>
    </div>
  );
}
