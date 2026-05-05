# Night Shift: Streamer Delivery

A small first playable browser-game vertical slice: a retro internet-horror delivery survival game built with React, TypeScript, Vite, and Canvas.

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Open the local Vite URL, usually `http://127.0.0.1:5173`.

## Build

```bash
npm run build
```

## Test

```bash
npm test
```

The Playwright smoke test starts the app, confirms the start screen, starts the game, moves the player, verifies the HUD, completes one delivery, and fails on browser console errors.

## Controls

- WASD: move
- Shift: sprint
- E: interact
- F: flashlight
- Space: dodge
- Escape: pause/resume

## Objective

Complete 5 deliveries, then reach the final broadcast tower and interact with it to win. You lose if health reaches 0, sanity reaches 0, or chat corruption reaches 100%.

## Known Limitations

- Procedural canvas art is used for the playable slice; production sprite sheets are planned in `ASSET_PLAN.md`.
- No real audio yet; feedback uses visual pulses.
- One map and one enemy type.
- No backend, persistence, settings menu, or save system.

## Next Recommended Improvements

- Generate and integrate transparent sprite sheets for the courier, Chat Wraith, props, and tower.
- Add sound effects and looping ambient audio.
- Add a short tutorial prompt and accessibility options.
- Add a second wraith behavior state and map variants.
