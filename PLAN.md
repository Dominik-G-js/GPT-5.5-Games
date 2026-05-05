# Night Shift: Streamer Delivery - First Playable Plan

## Player Goal
Survive one corrupted night shift by completing 5 cursed meme package deliveries, then reach the unlocked final broadcast tower to shut down the stream.

## Main Gameplay Loop
1. Read the current objective and follow the marker to the next delivery spot.
2. Navigate the compact neon city with WASD.
3. Manage sprint, dodge, flashlight battery, sanity, health, and chat corruption.
4. Complete deliveries with E while avoiding the Chat Wraith.
5. After 5 deliveries, follow the marker to the broadcast tower and interact to win.

## Controls
- WASD: move
- Shift: sprint while moving
- E: interact with delivery spots or final tower
- F: toggle flashlight
- Space: short dodge
- Escape: pause or resume

## Win State
The player wins by completing all 5 deliveries and interacting with the final broadcast tower.

## Fail States
- Health reaches 0
- Sanity reaches 0
- Chat corruption reaches 100%

## Progression
- The player starts with one active delivery objective.
- The Chat Wraith spawns after the first completed delivery.
- Each delivery grants money and followers but increases stream instability.
- The broadcast tower unlocks after the fifth delivery.

## Enemies
First version enemy: Chat Wraith.
- Spawns after delivery 1.
- Slowly follows the player.
- Moves faster when the flashlight is off or battery is empty.
- Damages sanity when close.
- Is pushed back briefly by an active flashlight cone.
- Has a readable glitch silhouette and proximity warning.

## UI
- Start screen
- Pause screen
- Game over screen
- Victory screen
- Health, sanity, battery bars
- Chat corruption meter
- Objective text
- Delivery counter
- Money and followers counter
- Fake live chat panel with event-reactive messages

## Visual Direction
Retro PS1-style internet-horror city:
- Dark neon streets
- Low-poly-like buildings and hard silhouettes
- Fake livestream overlay
- Corrupted chat panel
- Small courier character
- Distant glitch monster
- Readable objective markers and delivery points

Visual reference generated with `imagegen` and saved at `public/assets/visual-direction.png`.

## Sound Placeholder Strategy
The first playable does not ship audio files. Sound events are represented as short visual pulses:
- Damage screen shake
- Delivery flash
- Wraith proximity vignette
- Glitch overlay when corruption rises

Future audio pass should add compressed short loops and one-shot effects for delivery, flashlight, wraith proximity, damage, and victory.

## Milestone Order
1. Project scaffold and documentation.
2. Core React/Vite/TypeScript setup.
3. Simulation model, input map, and canvas renderer.
4. HUD, screens, chat events, and objective flow.
5. Chat Wraith behavior and fail/win states.
6. Playwright smoke test.
7. Build and local browser verification.

## Test Strategy
- TypeScript build through `npm run build`.
- Playwright smoke test launches the local app, starts the game, moves the player, verifies HUD, completes at least one delivery, and fails on browser console errors.
- Manual check for full loop, visual readability, pause, game over, and victory remains recommended.

## Known Limitations
- Canvas art is stylized procedural art guided by the generated concept, not a full sprite-sheet asset pass.
- No persistent save system.
- No real audio yet.
- One compact map and one enemy type only.
- Enemy behavior is intentionally simple for first playable readability.
