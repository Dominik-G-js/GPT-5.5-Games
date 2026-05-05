import {
  BASE_SPEED,
  BATTERY_DRAIN,
  BATTERY_RECHARGE,
  DELIVERY_RADIUS,
  DODGE_COOLDOWN,
  DODGE_DURATION,
  DODGE_SPEED,
  INITIAL_BATTERY,
  INITIAL_HEALTH,
  INITIAL_SANITY,
  MAP_HEIGHT,
  MAP_WIDTH,
  PLAYER_RADIUS,
  SPRINT_BATTERY_DRAIN,
  SPRINT_SPEED,
  TOWER_RADIUS,
  WRAITH_DAMAGE_RANGE,
  WRAITH_PUSH_RANGE,
  WRAITH_SPEED_DARK,
  WRAITH_SPEED_EMPTY,
  WRAITH_SPEED_LIT
} from './constants';
import { buildings, deliverySpots, spawnPoint, towerPosition } from './world';
import { GameEvent, GameState, InputState, Vec2 } from './types';

const cloneDeliveries = () => deliverySpots.map((spot) => ({ ...spot, position: { ...spot.position } }));

export function createGameState(): GameState {
  return {
    phase: 'start',
    player: {
      position: { ...spawnPoint },
      velocity: { x: 0, y: 0 },
      health: INITIAL_HEALTH,
      sanity: INITIAL_SANITY,
      battery: INITIAL_BATTERY,
      followers: 48,
      money: 12,
      flashlightOn: true,
      dodgeCooldown: 0,
      dodgeTime: 0,
      facing: { x: 1, y: 0 }
    },
    wraith: {
      active: false,
      position: { x: 1110, y: 710 },
      stunned: 0,
      pulse: 0
    },
    deliveries: cloneDeliveries(),
    towerUnlocked: false,
    towerPosition: { ...towerPosition },
    corruption: 8,
    objective: 'Press Start Shift to enter the stream.',
    interactionHint: '',
    completedDeliveries: 0,
    damageFlash: 0,
    glitchFlash: 0,
    proximity: 0,
    elapsed: 0,
    lowSanityAnnounced: false,
    lowBatteryAnnounced: false
  };
}

export function startGame(): GameState {
  const state = createGameState();
  state.phase = 'playing';
  updateObjective(state);
  return state;
}

export function stepGame(state: GameState, input: InputState, dt: number): GameState {
  if (state.phase !== 'playing') return state;

  const next: GameState = {
    ...state,
    player: { ...state.player, position: { ...state.player.position }, velocity: { ...state.player.velocity }, facing: { ...state.player.facing } },
    wraith: { ...state.wraith, position: { ...state.wraith.position } },
    deliveries: state.deliveries.map((spot) => ({ ...spot, position: { ...spot.position } })),
    lastEvent: undefined,
    damageFlash: Math.max(0, state.damageFlash - dt * 2.8),
    glitchFlash: Math.max(0, state.glitchFlash - dt * 1.7),
    elapsed: state.elapsed + dt
  };

  if (input.flashlight) {
    next.player.flashlightOn = !next.player.flashlightOn;
  }

  movePlayer(next, input, dt);
  handleInteractions(next, input);
  updateWraith(next, dt);
  updateMeters(next, dt);
  updateObjective(next);
  checkFailure(next);

  return next;
}

function movePlayer(state: GameState, input: InputState, dt: number) {
  const axis = {
    x: Number(input.right) - Number(input.left),
    y: Number(input.down) - Number(input.up)
  };
  const len = Math.hypot(axis.x, axis.y) || 1;
  const direction = { x: axis.x / len, y: axis.y / len };
  const moving = axis.x !== 0 || axis.y !== 0;

  if (moving) {
    state.player.facing = direction;
  }

  state.player.dodgeCooldown = Math.max(0, state.player.dodgeCooldown - dt);
  state.player.dodgeTime = Math.max(0, state.player.dodgeTime - dt);

  if (input.dodge && state.player.dodgeCooldown <= 0 && moving) {
    state.player.dodgeTime = DODGE_DURATION;
    state.player.dodgeCooldown = DODGE_COOLDOWN;
  }

  const sprinting = input.sprint && moving && state.player.battery > 4;
  const baseSpeed = sprinting ? SPRINT_SPEED : BASE_SPEED;
  const speed = state.player.dodgeTime > 0 ? DODGE_SPEED : baseSpeed;
  state.player.velocity = moving ? { x: direction.x * speed, y: direction.y * speed } : { x: 0, y: 0 };

  if (sprinting) {
    state.player.battery = Math.max(0, state.player.battery - SPRINT_BATTERY_DRAIN * dt);
  }

  const desired = {
    x: state.player.position.x + state.player.velocity.x * dt,
    y: state.player.position.y + state.player.velocity.y * dt
  };

  state.player.position = resolveCollisions(state.player.position, desired);
}

function resolveCollisions(current: Vec2, desired: Vec2): Vec2 {
  const clamped = {
    x: clamp(desired.x, PLAYER_RADIUS + 8, MAP_WIDTH - PLAYER_RADIUS - 8),
    y: clamp(desired.y, PLAYER_RADIUS + 8, MAP_HEIGHT - PLAYER_RADIUS - 8)
  };

  const xOnly = { x: clamped.x, y: current.y };
  const yOnly = { x: current.x, y: clamped.y };
  if (!blocked(clamped)) return clamped;
  if (!blocked(xOnly)) return xOnly;
  if (!blocked(yOnly)) return yOnly;
  return current;
}

function blocked(point: Vec2): boolean {
  return buildings.some((building) => (
    point.x > building.x - PLAYER_RADIUS &&
    point.x < building.x + building.w + PLAYER_RADIUS &&
    point.y > building.y - PLAYER_RADIUS &&
    point.y < building.y + building.h + PLAYER_RADIUS
  ));
}

function handleInteractions(state: GameState, input: InputState) {
  state.interactionHint = '';
  const nextDelivery = state.deliveries.find((spot) => !spot.completed);
  if (nextDelivery && distance(state.player.position, nextDelivery.position) <= DELIVERY_RADIUS) {
    state.interactionHint = `Press E to deliver: ${nextDelivery.label}`;
    if (input.interact) {
      nextDelivery.completed = true;
      state.completedDeliveries += 1;
      state.player.money += 28 + state.completedDeliveries * 4;
      state.player.followers += 90 + state.completedDeliveries * 34;
      state.corruption = clamp(state.corruption + 8 + state.completedDeliveries * 2, 0, 100);
      state.glitchFlash = 1;
      state.lastEvent = { type: 'delivery', label: nextDelivery.label };
      if (state.completedDeliveries === 1) {
        state.wraith.active = true;
        state.wraith.position = { x: 1110, y: 705 };
        state.lastEvent = { type: 'wraith' };
      }
      if (state.completedDeliveries >= 5) {
        state.towerUnlocked = true;
        state.lastEvent = { type: 'towerUnlocked' };
      }
    }
    return;
  }

  if (state.towerUnlocked && distance(state.player.position, state.towerPosition) <= TOWER_RADIUS) {
    state.interactionHint = 'Press E to shut down the broadcast tower';
    if (input.interact) {
      state.phase = 'won';
      state.lastEvent = { type: 'victory' };
    }
  }
}

function updateWraith(state: GameState, dt: number) {
  if (!state.wraith.active) {
    state.proximity = 0;
    return;
  }

  state.wraith.pulse += dt;
  state.wraith.stunned = Math.max(0, state.wraith.stunned - dt);
  const toPlayer = sub(state.player.position, state.wraith.position);
  const dist = Math.max(1, Math.hypot(toPlayer.x, toPlayer.y));
  const dir = { x: toPlayer.x / dist, y: toPlayer.y / dist };
  state.proximity = clamp(1 - dist / 340, 0, 1);

  const lit = state.player.flashlightOn && state.player.battery > 0;
  const inBeam = lit && dist < WRAITH_PUSH_RANGE && dot(dir, state.player.facing) > 0.25;
  if (inBeam) {
    state.wraith.stunned = 0.2;
    state.wraith.position.x -= dir.x * 92 * dt;
    state.wraith.position.y -= dir.y * 92 * dt;
  } else {
    const speed = state.player.battery <= 0 ? WRAITH_SPEED_EMPTY : lit ? WRAITH_SPEED_LIT : WRAITH_SPEED_DARK;
    const modifier = state.wraith.stunned > 0 ? 0.35 : 1;
    state.wraith.position.x += dir.x * speed * modifier * dt;
    state.wraith.position.y += dir.y * speed * modifier * dt;
  }

  state.wraith.position.x = clamp(state.wraith.position.x, 30, MAP_WIDTH - 30);
  state.wraith.position.y = clamp(state.wraith.position.y, 30, MAP_HEIGHT - 30);

  if (dist < WRAITH_DAMAGE_RANGE) {
    state.player.sanity = Math.max(0, state.player.sanity - (lit ? 7 : 12) * dt);
    state.corruption = clamp(state.corruption + 3.2 * dt, 0, 100);
    state.damageFlash = Math.max(state.damageFlash, 0.45);
    if (Math.floor(state.elapsed * 2) % 5 === 0) {
      state.lastEvent = { type: 'damage' };
    }
  }
}

function updateMeters(state: GameState, dt: number) {
  if (state.player.flashlightOn && state.player.battery > 0) {
    state.player.battery = Math.max(0, state.player.battery - BATTERY_DRAIN * dt);
  } else {
    state.player.battery = Math.min(100, state.player.battery + BATTERY_RECHARGE * dt);
  }

  state.corruption = clamp(state.corruption + (state.wraith.active ? 0.45 : 0.15) * dt, 0, 100);

  if (state.player.sanity <= 35 && !state.lowSanityAnnounced) {
    state.lowSanityAnnounced = true;
    state.lastEvent = { type: 'lowSanity' };
  }
  if (state.player.battery <= 24 && !state.lowBatteryAnnounced) {
    state.lowBatteryAnnounced = true;
    state.lastEvent = { type: 'lowBattery' };
  }
  if (state.player.battery > 45) {
    state.lowBatteryAnnounced = false;
  }
}

function updateObjective(state: GameState) {
  if (state.phase === 'won') {
    state.objective = 'Broadcast terminated.';
    return;
  }
  const nextDelivery = state.deliveries.find((spot) => !spot.completed);
  if (nextDelivery) {
    state.objective = `Deliver cursed package to ${nextDelivery.label}.`;
  } else {
    state.objective = 'Reach the final broadcast tower and shut it down.';
  }
}

function checkFailure(state: GameState) {
  let reason = '';
  if (state.player.health <= 0) reason = 'Health depleted';
  if (state.player.sanity <= 0) reason = 'Sanity collapsed';
  if (state.corruption >= 100) reason = 'Chat corruption hit 100%';
  if (reason) {
    state.phase = 'lost';
    state.loseReason = reason;
    state.lastEvent = { type: 'gameOver', reason };
  }
}

export function currentTarget(state: GameState): Vec2 {
  const nextDelivery = state.deliveries.find((spot) => !spot.completed);
  return nextDelivery?.position ?? state.towerPosition;
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
