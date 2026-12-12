# SonusLab — Architecture & Design

## Stack and shape

- React 19 + TypeScript + Vite + Tailwind CSS 4, wouter for routes.
- **No server, no database.** Everything runs in the browser: Web Speech API
  (`SpeechRecognition` / `SpeechSynthesis`), Web Audio API and `navigator.vibrate`.
  Persistence is `localStorage` only. Publishing is a static build.
- Routes: `/` (home), `/tutor`, `/lab`, `/progress`, `/settings`.

```
client/src/
  lib/audio.ts        AudioContext engine: tones, earcons, bass-thump fallback
  lib/haptics.ts      navigator.vibrate wrapper with capability detection
  lib/speech.ts       SpeechSynthesis queue: rate, sentence pacing, cancel
  lib/recognition.ts  SpeechRecognition wrapper + command grammar
  lib/content.ts      symbol→speech normaliser, sentence splitter, lesson builder, quiz scoring
  lib/topics.ts       curated lessons and authored quiz questions
  lib/progress.ts     localStorage store for lessons, steps, quiz results
  lib/settings.tsx    settings context (rate, pauses, narration engine, haptics…)
  components/AppShell.tsx  rail nav, status console, live regions, screen curtain
  components/tutor/*  step reader, rate control, quiz panel
  components/lab/*    logic gate lab, bubble sort lab
  pages/*             Home, Tutor, Lab, Progress, Settings
```

### Narration rules

One `SpeechEngine` owns all speech. Step text is spoken sentence by sentence with a 2 s pause
between sentences, so screen-reader-style "wall of speech" never happens. In screen-reader mode
the engine is muted and the same text is pushed to an assertive live region instead.

### Feedback rules

A single `signal(kind)` helper maps semantic events to sound + haptics:
`true/1` → high crisp tone + `[100,50,100]`, `false/0` → soft low tone + `[120]`,
everything else (listen, process, confirm, navigate, error) has its own short earcon.

## Design

**Design Movement** — "Instrument panel minimalism": the restraint of a high-end audio interface
(Braun / Teenage Engineering lineage) rather than a dashboard of cards.

**Core Principles**
1. Sound first, pixels second — every visual state also exists as tone, speech or haptic.
2. One thing at a time — a single active line of content, never two competing focal points.
3. Generous silence — wide margins and slow easing instead of dense grids and motion.
4. Legible by default — Atkinson Hyperlegible, 20px base, 1.6 line height, AAA contrast.

**Color Philosophy** — A warm near-black room (#0B0A08) so light-sensitive eyes are not hit by a
white page, with parchment text (#F6F1E6, ~17:1) and one resonant amber (#FFC46B, ~11:1) reserved
for the live signal: listening rings, active step, focus. Mint (#8FE6C6) marks success only.
Color never carries meaning alone.

**Layout Paradigm** — A left instrument rail (fixed, 88px, amber hairlines) with numbered zones,
and a single content column that behaves like a tape transport: one large line, transport
controls beneath, status console pinned at the bottom. Asymmetric, edge-anchored, never centered
grid-of-cards.

**Signature Elements**
1. Concentric listening rings around the mic that breathe while the microphone is open.
2. A thin amber "signal spine" running down the rail, its ticks marking completed steps.
3. A bottom status console that always shows the last spoken line and the live key hints.

**Interaction Philosophy** — The keyboard is the instrument: Space talks, Enter advances, Esc
silences, arrows move. Every action answers instantly with sound, so the user never waits for
speech to know something happened.

**Animation** — 120–240 ms, ease-out, transform/opacity only. Rings pulse at 2.4 s when
listening. All motion is disabled under `prefers-reduced-motion`.

**Typography System** — Space Grotesk for display (28–64px, tight tracking), Atkinson
Hyperlegible for body and controls (20–26px). Numerals tabular in the lab. No text below 16px,
no italics for content.

**Brand Essence** — The study room that listens: an audio-first lab where blind and
neurodivergent students can *hear* logic and *feel* a sort. Calm, precise, generous.

**Brand Voice** — Direct, warm, never chirpy. "One step at a time. Press Enter when you're ready."
"Five numbers, one pass. Listen for the swap."

**Wordmark & Logo** — "SonusLab" set in Space Grotesk with the "o" replaced by a breathing ring;
the mark is three concentric arcs in amber on near-black.

**Signature Brand Color** — Sonus Amber `#FFC46B`.
