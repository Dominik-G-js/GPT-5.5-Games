# Implementation Decisions

## 2026-05-05

- Chose React + TypeScript + Vite with Canvas rendering instead of Phaser 3 for the first playable. The repository was empty, and Canvas keeps the vertical slice dependency-light while still satisfying the requested target stack.
- Separated simulation (`src/game/simulation.ts`), rendering (`src/game/render.ts`), world data (`src/game/world.ts`), input (`src/game/input.ts`), and React UI (`src/App.tsx`).
- Used DOM for HUD, chat, and screens so text-heavy UI remains crisp and testable.
- Generated one screenshot-style visual direction image with built-in `imagegen`, copied to `public/assets/visual-direction.png`, and saved reusable prompts in `ASSET_PLAN.md`.
