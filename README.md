# Terry Huang — Personal Portfolio

A magic-themed personal website built with **Vite + React**. The homepage at
`/` flies through an ink-painted deck over Toronto. The previous portfolio
remains available at `/classic.html`. Both entries build into `dist/`.

## Ink homepage

- `src/Home.jsx` displays the profile from `src/data.js`, including a text
  fallback for browsers without WebGL 2.
- `src/ink/score.js` controls the deck, camera and timing. `stage.js` draws
  the scene. `signature.js` holds the hand-drawn name and `captions.js`
  maps the other two lines to the same writing clock.
- The flight keeps both corner indices on every card. Project and experience
  illustrations alternate with three close passes for Python, AWS and PostgreSQL.
  The `flightSkills` list in `src/ink/deck.js` selects these from the 24 skill marks.
- After the signature, A, J, Q and K drift forward. The flight and landing
  take about 13 seconds together. Open the spade Ace for ten projects or
  the diamond King for five roles. Select a print to enlarge it, then browse
  with the arrows, a swipe or a tap on the rotating card. The club Queen
  opens Education. Choose a field for coursework or Explore Skills for
  all 24 skills, filter by category and select a card for related work.
  The Jack of hearts opens a professional profile with awards and credentials.
  Select My interests for music, magic and books, then the piano to approach the
  keys and play C4 through C5. Each note deals a heart from Ace through King.
  Escape steps back through these views to the deck.
- `src/ink/About.jsx` reads the biography, credentials, books, languages and links from
  `about` in `src/data.js`. The WebGL piano and its playable octave share
  a projection in `src/ink/keybed.js`. Run `node tests/keybed.mjs` to check
  framing and key positions. The keyboard shares the classic site's samples.
- `src/ink/college.js` projects the three layers of `art/college.webp`.
  `FieldMark.jsx` sends code fragments out of the computer screen before
  the CS fields and courses appear. `Gaussian.jsx` projects
  the statistical surface. `BlankDeck.jsx` deals one shared layer of blank cards underneath the skills.
  Edit `university` and `toolkit` in `src/data.js` to update the content.
- Escape returns from a detail view to the index, from the index to the deck,
  or skips the opening flight. R replays the flight from the deck. Reduced
  motion opens directly on the four choices and skips transitions.
- `src/ink/disperse.js` moves the deck edges, signature strokes, glyphs and
  architecture independently. `src/ink/exhibition.js` assembles the prints
  and maps project IDs to tiles in `art/works-v2.webp`. The portfolio itself
  uses the original spade. The career prints use `art/experience.webp`.
  The copy, role highlights and GitHub links live in `src/data.js`.
- Run `node tests/flight.mjs` to check the deck and camera at six aspect ratios.
  In development, use `window.seekFrame(12.5)` for a still at score time 12.5
  or `window.seekFrame(21, .5)` to inspect the midpoint of the ink transition.

## Stack
- React 18 (no UI framework — hand-rolled CSS)
- Vite for dev/build
- Pure Canvas 2D for the sparkle / confetti layers
- CSS 3D transforms for the card flip
- Fonts: Fraunces (serif), Geist (sans), Caveat (script), JetBrains Mono

## Run locally

```bash
npm install
npm run dev
# → http://localhost:5173
```

Or, on Windows, just double-click `dev.cmd`.

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # serves the build
```

## Classic layout

| # | Section | What's inside |
|---|---------|---------------|
| — | Hero | Name, intro, magician card |
| i. | Acts | 5 fanned cards — every job I've held |
| ii. | Tricks | 7 fanned cards — every project I've shipped |
| iii. | Library | Skills shelf |
| iv. | Stage | University of Toronto playbill |
| v. | Encore | Contact links |

Click any card to flip it open with confetti. Use the side dock (right edge) or
press the keyboard shortcuts in the deck chooser to navigate.

— Terry

## Credits
Piano samples in `public/piano/` are from the Salamander Grand Piano by Alexander Holm, licensed CC-BY 3.0.
