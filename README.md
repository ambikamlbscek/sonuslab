# SonusLab

An audio-first study app for blind and neurodivergent students in technical
courses. Two modules: a calm voice tutor that reads dense notes as a few short
spoken steps, and an audio-haptic lab for logic gates and bubble sort. No
account, no server — everything runs in the browser and saves to local storage.

Live site: https://ambikamlbscek.github.io/sonuslab/

## Run it locally

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Checks

```bash
pnpm check        # TypeScript
pnpm vitest run   # unit tests
pnpm build:static # production build into dist/public
```

## Deploy to GitHub Pages

```bash
./scripts/deploy-pages.sh
```

The script builds with `VITE_BASE=/sonuslab/` (the app's router reads that base
from `import.meta.env.BASE_URL`), copies `index.html` to `404.html` so deep
links work, and pushes the output to the `gh-pages` branch that GitHub Pages
serves. Settings → Pages in the repository shows the source and URL.

## How it works

- **Voice tutor** (`client/src/pages/Tutor.tsx`): turns a topic or pasted notes
  into four or five micro-steps, converts math and logic symbols into spoken
  words, narrates one step per Enter press with two-second pauses, then runs a
  spoken quick quiz. Nine curated lessons live in `client/src/lib/topics.ts`.
- **Audio-haptic lab** (`client/src/pages/Lab.tsx`): AND/OR/XOR/NAND toggled with
  arrow keys, and a five-number bubble sort where values are pitches and swaps
  are haptic pulses. Logic 1 is a crisp high tone with a double pulse; 0 is a
  soft low tone with one pulse. Devices without vibration get a bass thump.
- **Keys**: hold Space to talk, Enter for the next step, Esc to stop speech,
  arrows to navigate and toggle, 1–6 for pages, Shift+C for the audio-only
  curtain, H to hear the shortcut list.
- Speech recognition needs Chrome or Edge; everything else degrades to typing
  and sound. Progress is stored under `sonuslab.progress.v1` in local storage.
