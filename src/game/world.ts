import { Building, DeliverySpot, Prop, Vec2 } from './types';

export const buildings: Building[] = [
  { x: 55, y: 55, w: 190, h: 130, floors: 3, sign: 'VOD' },
  { x: 320, y: 45, w: 180, h: 155, floors: 4, sign: 'CLIP' },
  { x: 585, y: 70, w: 230, h: 125, floors: 3, sign: '24H' },
  { x: 930, y: 55, w: 240, h: 170, floors: 5, sign: 'LIVE' },
  { x: 85, y: 520, w: 220, h: 185, floors: 4, sign: 'MOD' },
  { x: 390, y: 555, w: 210, h: 145, floors: 3, sign: 'GIF' },
  { x: 710, y: 525, w: 165, h: 195, floors: 4, sign: '404' },
  { x: 990, y: 505, w: 205, h: 180, floors: 4, sign: 'SUB' }
];

export const deliverySpots: DeliverySpot[] = [
  { id: 'd1', label: 'Neon Mailbox', position: { x: 278, y: 315 }, completed: false },
  { id: 'd2', label: 'Server Kiosk', position: { x: 870, y: 310 }, completed: false },
  { id: 'd3', label: 'Alley Altar', position: { x: 642, y: 675 }, completed: false },
  { id: 'd4', label: 'Apartment Buzzer', position: { x: 1135, y: 392 }, completed: false },
  { id: 'd5', label: 'Vending Shrine', position: { x: 210, y: 455 }, completed: false }
];

export const props: Prop[] = [
  { kind: 'lamp', x: 300, y: 255 },
  { kind: 'lamp', x: 535, y: 275 },
  { kind: 'lamp', x: 815, y: 245 },
  { kind: 'lamp', x: 1025, y: 315 },
  { kind: 'lamp', x: 350, y: 485 },
  { kind: 'lamp', x: 780, y: 485 },
  { kind: 'trash', x: 512, y: 438 },
  { kind: 'trash', x: 680, y: 426 },
  { kind: 'trash', x: 944, y: 452 },
  { kind: 'trash', x: 180, y: 390 },
  { kind: 'sign', x: 660, y: 245, label: 'NO SIGNAL' },
  { kind: 'sign', x: 1010, y: 455, label: 'CHAT SLOW' },
  { kind: 'barrier', x: 1185, y: 275 },
  { kind: 'barrier', x: 60, y: 350 }
];

export const spawnPoint: Vec2 = { x: 170, y: 310 };
export const towerPosition: Vec2 = { x: 640, y: 378 };
