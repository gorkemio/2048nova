<div align="center">

<img src="public/icon-192.png" width="88" alt="2048 Nova icon" />

# 2048 Nova

**CLASSIC PUZZLE, REFINED**

A modern, minimal take on 2048 for the web.<br/>
Slide, merge and chase 2048 in a calm, focus-friendly interface. Installable and playable offline.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline_ready-5a0fc8?logo=pwa&logoColor=white)
![Vitest](https://img.shields.io/badge/unit-Vitest-6e9f18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2ead33?logo=playwright&logoColor=white)

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/game-dark.png" width="260" alt="2048 Nova gameplay in dark theme" /></td>
    <td align="center"><img src="docs/screenshots/game-light.png" width="260" alt="2048 Nova gameplay in light theme" /></td>
    <td align="center"><img src="docs/screenshots/how-to-play.png" width="260" alt="2048 Nova how-to-play dialog" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Dark theme</sub></td>
    <td align="center"><sub>Light theme</sub></td>
    <td align="center"><sub>How to play</sub></td>
  </tr>
</table>

## How to play

Slide every tile on the 4×4 board in one direction. When two tiles with the same number touch, they **merge into one** that is worth twice as much. A new tile appears after every move.

Reach the **2048** tile to win, then keep playing for a higher score.

## Features

- 🎮 **Faithful mechanics.** No tile merges twice in one move, merges are resolved in the direction of the slide, and new tiles appear in a predictable, testable way.
- ↩️ **One-step undo.** Board snapshots are deep-copied, so undo never changes earlier state by accident.
- 📱 **Built for phones first.** Swipes don't fight page scrolling (`touch-action: none`), the layout respects safe areas, and it fits the screen with dynamic viewport units (`dvh`).
- 🎨 **Polished look.** Frosted-glass panels, dark and light themes from HSL tokens, and smooth tile animations on the GPU.
- ♿ **Accessible (aiming for WCAG AA).** Focus stays inside open dialogs, screen readers hear score changes through `aria-live`, and you can play with the arrow keys or WASD.
- 🔊 **Synthesized sound.** Every sound is generated live with the Web Audio API, and there are no audio files.
- 💾 **Safe saving.** Saved games are checked against a schema when loaded, so a corrupt save falls back to a fresh game.
- 🔌 **Installable PWA.** Static assets are cached ahead of time, the app opens offline, and a small toast lets you choose when to update.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move tiles | Arrow keys or `W` `A` `S` `D` | Swipe |
| Undo | `Ctrl/Cmd + Z` or the **Undo** button | **Undo** button |
| New game | **New Game** button | **New Game** button |

## Tech stack

| | |
| --- | --- |
| **UI** | React 19, TypeScript, CSS Modules with HSL design tokens |
| **Build** | Vite 8, `vite-plugin-pwa` (Workbox) |
| **Audio** | Web Audio API with oscillators and ADSR envelopes |
| **Quality** | Vitest, React Testing Library, Playwright end-to-end tests, Oxlint |

## Getting started

```bash
git clone https://github.com/gorkemio/2048nova.git
cd 2048nova
npm install
npm run dev
```

Then open the local URL that Vite prints.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run build:games` | Build for the `/games/2048nova/` path |
| `npm run build:subdomain` | Build for a root `/` deployment |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit, component and PWA tests (Vitest) |
| `npm run test:e2e` | Run the end-to-end tests (Playwright, Chromium) |
| `npm run lint` | Lint with Oxlint |
| `npm run typecheck` | Run the TypeScript compiler with no output |

> **Note:** On Node.js 25 and later, the built-in `localStorage` hides the jsdom one. Run the unit tests with
> `NODE_OPTIONS=--no-experimental-webstorage npm test`.

### Deployment base path

The base path is set at build time with `VITE_APP_BASE`. The PWA manifest's `start_url` and `scope` follow it.

| Target | Base path | Command |
| --- | --- | --- |
| Personal site path | `/games/2048nova/` | `npm run build:games` |
| Dedicated subdomain | `/` | `npm run build:subdomain` |

## Project structure

```
src/
├── game/        # Pure logic: board, moves, random tiles, storage and schema checks
├── hooks/       # useGame, useSwipe, useGameAudio
├── components/  # Header, ScoreBoard, Controls, Board, Tile, Modal, UpdateToast
├── audio/       # Web Audio synth engine
└── styles/      # Design tokens
tests/e2e/       # Playwright specs
```

The game logic in `src/game` has no UI code, so it can be tested on its own. Hooks connect it to React, and the components only draw what they receive.

## Part of a collection

2048 Nova is one of four calm, focus-friendly puzzle games built on the same foundations:

| Game | Genre | Tagline |
| --- | --- | --- |
| **2048 Nova** | Number merging | Classic puzzle |
| [**Flow State**](https://github.com/gorkemio/flowstate) | Path connection | Connect • Breathe • Complete |
| [**Block Ritual**](https://github.com/gorkemio/blockritual) | Block placement | Place • Clear • Repeat |
| [**Pixel Logic**](https://github.com/gorkemio/pixellogic) | Nonogram | Reveal • Reason • Rest |
