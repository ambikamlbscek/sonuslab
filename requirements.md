# SonusLab — Requirements

SonusLab is an audio-first study lab for blind and neurodivergent college students taking
technical courses (Engineering, Computer Science, Digital Logic). Nothing in the product may
depend on seeing a diagram. Everything must be reachable by keyboard and, where the browser
allows it, by voice.

## 1. Calm step-by-step voice tutor

- **Input**: the student can speak a course topic through the microphone (hold Space) or
  type/paste dense lecture notes. Both paths feed the same lesson builder.
- **Breakdown**: any input becomes 4–5 short, plain-English micro-steps. Complex math and logic
  symbols are converted to spoken words before narration (`∧` → "and", `x²` → "x squared",
  `≤` → "less than or equal to", and so on). Figure references, citations, markup and URLs are
  stripped so they are not read aloud.
- **Sources**: a built-in library of curated lessons (bubble sort, logic gates, truth tables,
  Karnaugh maps, binary numbers, Big-O, flip-flops, recursion) answers known topics; unknown
  topics fall back to a study scaffold; pasted notes are parsed and chunked into 4–5 steps.
- **One step at a time**: narration reads only the current step. Enter or the spoken word
  "Next" advances. Arrow keys move back/forward. Esc stops speech instantly.
- **Speech rate**: slider from 0.75x to 1.75x, applied to narration immediately and persisted.
- **Comprehension pauses**: a two-second silence between sentences by default (toggleable).
- **Quick voice quiz**: one spoken conceptual question at a time, listens to the spoken answer,
  scores it by key-term overlap, and always replies with encouraging audio feedback plus a hint
  when the answer misses the point. Progress is counted but never punitive.

## 2. Audio-haptic concept lab

- **Logic gate mode**: AND, OR, XOR, NAND. Left/Right selects a control (gate, Input A, Input B);
  Up/Down cycles the gate or toggles an input; the output is announced with tone and haptics.
- **Bubble sort mode**: a five-number array. Left/Right moves the cursor and plays each value as
  a musical pitch; Up/Enter performs one comparison/swap step; Down undoes a step; R reshuffles;
  P reads the array. A guided mode asks the student to decide whether to swap (Y/N or voice).
- **Sensory contract** (identical everywhere):
  - true / 1 / active → crisp high tone + double pulse `navigator.vibrate([100, 50, 100])`
  - false / 0 / inactive → soft low tone + single gentle pulse `navigator.vibrate([120])`
  - when `navigator.vibrate` is unavailable, a Web Audio bass thump replaces the pulse.

## 3. Accessibility and neurodivergent UX

- **Keyboard**: Space (hold to talk), Enter (next / confirm), Esc (stop speech), arrows
  (navigate and toggle lab controls). Every control is a native element with a visible focus ring.
- **Voice**: hands-free command mode understands next, back, repeat, stop, quiz, slower, faster,
  home, tutor, lab, progress, settings, curtain, help, gate names, true/false and yes/no.
- **Earcons**: short Web Audio chimes for listening start/stop, processing, confirmation,
  navigation, toggles and errors, so the app does not narrate every keypress.
- **WCAG AAA**: semantic landmarks, skip link, `aria-live="assertive"` status region, 7:1+
  contrast, 20px base type with 1.6 line height, reduced-motion support, visible focus.
- **Screen-reader mode**: narration can be handed to the user's own screen reader instead of the
  built-in voice, so nothing is spoken twice.
- **Audio-only screen curtain**: one toggle hides every visual and leaves a minimal, high-contrast
  panel with the current line and three controls, for distraction-free listening.
- **Progress**: lessons, current step, quiz attempts and settings persist in `localStorage`, with a
  spoken and on-screen summary plus a reset control.
