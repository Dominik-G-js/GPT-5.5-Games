export type GamePhase = 'start' | 'playing' | 'paused' | 'won' | 'lost';

export type Vec2 = {
  x: number;
  y: number;
};

export type DeliverySpot = {
  id: string;
  label: string;
  position: Vec2;
  completed: boolean;
};

export type Building = {
  x: number;
  y: number;
  w: number;
  h: number;
  floors: number;
  sign?: string;
};

export type Prop = {
  kind: 'lamp' | 'trash' | 'sign' | 'barrier';
  x: number;
  y: number;
  label?: string;
};

export type Player = {
  position: Vec2;
  velocity: Vec2;
  health: number;
  sanity: number;
  battery: number;
  followers: number;
  money: number;
  flashlightOn: boolean;
  dodgeCooldown: number;
  dodgeTime: number;
  facing: Vec2;
};

export type ChatWraith = {
  active: boolean;
  position: Vec2;
  stunned: number;
  pulse: number;
};

export type ChatMessage = {
  id: number;
  author: string;
  body: string;
  tone: 'normal' | 'bad' | 'good' | 'system';
};

export type GameEvent =
  | { type: 'delivery'; label: string }
  | { type: 'wraith' }
  | { type: 'lowSanity' }
  | { type: 'lowBattery' }
  | { type: 'towerUnlocked' }
  | { type: 'damage' }
  | { type: 'victory' }
  | { type: 'gameOver'; reason: string };

export type GameState = {
  phase: GamePhase;
  player: Player;
  wraith: ChatWraith;
  deliveries: DeliverySpot[];
  towerUnlocked: boolean;
  towerPosition: Vec2;
  corruption: number;
  objective: string;
  interactionHint: string;
  completedDeliveries: number;
  lastEvent?: GameEvent;
  damageFlash: number;
  glitchFlash: number;
  proximity: number;
  elapsed: number;
  lowSanityAnnounced: boolean;
  lowBatteryAnnounced: boolean;
  loseReason?: string;
};

export type InputState = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  interact: boolean;
  flashlight: boolean;
  dodge: boolean;
  pause: boolean;
};
