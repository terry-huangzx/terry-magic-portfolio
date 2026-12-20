# Notes for AI agents

This is Terry Huang's personal portfolio site. Everything on it is themed as a magic show: each job and project is a playing card that flips open and throws confetti. Read this file before you change anything.

## Running it

```bash
npm install
npm run dev      # http://127.0.0.1:5173 (strictPort, so it fails if 5173 is taken)
npm run build    # outputs to dist/
npm run preview  # serves the build
```

`dev.cmd` is a Windows shortcut for `npm run dev`. `node_modules/` and `dist/` are gitignored and rebuildable.

## Stack

- Vite 5 + React 18. No UI framework, no router, no state library.
- All CSS is hand-written in one file, `src/styles.css`. Colors are CSS variables at the top (`--midnight`, `--ink`, `--bone`, `--gold`, `--gold-soft`, `--gold-warm`, `--blue`, `--royal`, ...).
- Canvas 2D draws the sparkles and confetti. CSS 3D transforms flip the cards.
- Fonts: Fraunces (serif), Geist (sans), Caveat (handwritten), JetBrains Mono.
- There are no tests and no linter. To check a change, run `npm run build`, then look at the page in a browser.

## Where things are

| File | What it holds |
|------|---------------|
| `src/data.js` | **All the text content.** `experiences` (job cards), `projects` (project cards), `skills`. To change wording, edit only this file. |
| `src/App.jsx` | Page layout and sections: Hero (`#hero`), Acts (`#acts`, jobs), Tricks (`#tricks`, projects), Library (`#library`, skills), Stage (`#stage`, U of T), Encore (`#encore`, contact). Also the magician SVG and the deck chooser (keys `1`/`a` open Acts, `2`/`t` open Tricks, `Esc` closes). |
| `src/components/Deck.jsx` | The fanned card deck and card flip. |
| `src/components/Piano.jsx` | The playable piano in the hero "RCM Level 10" card. |
| `src/components/Sparkles.jsx`, `Confetti.jsx` | Canvas effect layers. |
| `src/components/Cursor.jsx` | Custom cursor and spray trail. The real cursor is hidden (`cursor: none`) on wide screens. |
| `public/piano/` | Piano audio samples. |

## The piano

- One octave, C4 to C5: 8 white keys and 5 black keys. You can press keys or drag across them, with a mouse or on a touch screen.
- It plays real piano recordings from the **Salamander Grand Piano** by Alexander Holm, licensed **CC-BY 3.0**. The credit is in README.md, so keep it there.
- There are only 5 samples (`C4`, `Ds4`, `Fs4`, `A4`, `C5` .mp3, about 350 KB in total). Every other note plays the nearest sample at a higher or lower pitch by changing its playback speed (`playbackRate`).
- The samples start loading as soon as the pointer enters the piano, so the first note is not delayed. A held key keeps sounding. When the key is released, the note fades out over 0.4 s, like a piano damper.
- To add more notes, download more files from the same Salamander set (https://tonejs.github.io/audio/salamander/), then add them to the `SAMPLES` map.

## Design decisions Terry made (do not undo them)

- **Selected text is light blue** (`::selection { background: #bfdcff }`). Terry chose this on purpose.
- **Piano keys stay gold** on hover and while pressed. Terry asked for light blue only on text selection, so don't make the keys blue to match.
- Keep the magic and playing-card theme, and the gold and midnight-blue color scheme, in anything new you add.

## Content facts

- Current job: Data Engineer co-op at SingleKey through U of T's ASIP program, May 2026 to Aug 2027.
- Content that is personal (dates, job details, numbers) has to come from Terry. Don't make any of it up.

## Unknown / to confirm with Terry

- **Deployment:** there is no deploy config in the repo, and we don't know whether or where the site is live. Ask Terry before you set up hosting.
- **Next features:** there is no written backlog yet. Ask Terry what to work on next.

## Conventions

- Work on `main` unless Terry asks for a branch.
- Commit only when Terry asks.
- Terry usually writes to agents in Chinese and prefers replies in Chinese.
