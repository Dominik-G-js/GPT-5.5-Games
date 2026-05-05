import { MAP_HEIGHT, MAP_WIDTH } from './constants';
import { buildings, props } from './world';
import { currentTarget, distance } from './simulation';
import { GameState, Vec2 } from './types';

type Camera = {
  x: number;
  y: number;
  scale: number;
};

export function renderGame(ctx: CanvasRenderingContext2D, state: GameState, width: number, height: number) {
  ctx.clearRect(0, 0, width, height);
  const camera = makeCamera(state.player.position, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.scale, camera.scale);
  ctx.translate(-camera.x, -camera.y);

  drawWorld(ctx, state);
  drawObjectivePath(ctx, state);
  drawDeliveries(ctx, state);
  drawTower(ctx, state);
  drawWraith(ctx, state);
  drawPlayer(ctx, state);

  ctx.restore();
  drawScreenEffects(ctx, state, width, height);
}

function makeCamera(player: Vec2, width: number, height: number): Camera {
  const scale = Math.min(width / 960, height / 620, 1.05);
  const viewW = width / scale;
  const viewH = height / scale;
  return {
    x: clamp(player.x, viewW / 2, MAP_WIDTH - viewW / 2),
    y: clamp(player.y, viewH / 2, MAP_HEIGHT - viewH / 2),
    scale
  };
}

function drawWorld(ctx: CanvasRenderingContext2D, state: GameState) {
  const street = ctx.createLinearGradient(0, 0, MAP_WIDTH, MAP_HEIGHT);
  street.addColorStop(0, '#070914');
  street.addColorStop(0.48, '#101528');
  street.addColorStop(1, '#07020f');
  ctx.fillStyle = street;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  ctx.strokeStyle = 'rgba(80, 255, 224, 0.08)';
  ctx.lineWidth = 2;
  for (let x = 80; x < MAP_WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 80, MAP_HEIGHT);
    ctx.stroke();
  }

  drawRoad(ctx, 0, 245, MAP_WIDTH, 260);
  drawRoad(ctx, 455, 0, 245, MAP_HEIGHT);
  drawRoad(ctx, 825, 0, 210, MAP_HEIGHT);

  for (const building of buildings) {
    const topOffset = building.floors * 9;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(building.x + 12, building.y + 18, building.w, building.h);
    ctx.fillStyle = '#11182c';
    ctx.fillRect(building.x, building.y - topOffset, building.w, building.h + topOffset);
    ctx.fillStyle = '#0a0d19';
    ctx.fillRect(building.x + 8, building.y - topOffset + 8, building.w - 16, building.h + topOffset - 16);
    ctx.strokeStyle = '#273150';
    ctx.lineWidth = 3;
    ctx.strokeRect(building.x, building.y - topOffset, building.w, building.h + topOffset);
    for (let i = 0; i < building.floors; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#30f6d533' : '#fb3cff30';
      ctx.fillRect(building.x + 22 + i * 26, building.y - topOffset + 24 + i * 6, 16, 10);
    }
    if (building.sign) {
      ctx.fillStyle = '#ff3df0';
      ctx.fillRect(building.x + building.w - 68, building.y + 18, 52, 20);
      ctx.fillStyle = '#110914';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(building.sign, building.x + building.w - 60, building.y + 33);
    }
  }

  for (const prop of props) {
    if (prop.kind === 'lamp') drawLamp(ctx, prop.x, prop.y);
    if (prop.kind === 'trash') drawTrash(ctx, prop.x, prop.y);
    if (prop.kind === 'sign') drawNeonSign(ctx, prop.x, prop.y, prop.label ?? 'LIVE');
    if (prop.kind === 'barrier') drawBarrier(ctx, prop.x, prop.y);
  }

  if (state.player.flashlightOn && state.player.battery > 0) {
    drawFlashlightBeam(ctx, state.player.position, state.player.facing);
  }
}

function drawRoad(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#14182b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.setLineDash([28, 32]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h / 2);
  ctx.lineTo(x + w - 18, y + h / 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawObjectivePath(ctx: CanvasRenderingContext2D, state: GameState) {
  const target = currentTarget(state);
  const player = state.player.position;
  const angle = Math.atan2(target.y - player.y, target.x - player.x);
  const marker = { x: player.x + Math.cos(angle) * 78, y: player.y + Math.sin(angle) * 78 };
  ctx.save();
  ctx.translate(marker.x, marker.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffe86f';
  ctx.shadowColor = '#ffe86f';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDeliveries(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const spot of state.deliveries) {
    ctx.save();
    ctx.translate(spot.position.x, spot.position.y);
    ctx.fillStyle = spot.completed ? '#2a3140' : '#23f7d8';
    ctx.strokeStyle = spot.completed ? '#5d6472' : '#ff40e6';
    ctx.lineWidth = 3;
    ctx.shadowColor = spot.completed ? 'transparent' : '#23f7d8';
    ctx.shadowBlur = spot.completed ? 0 : 18;
    ctx.beginPath();
    ctx.rect(-16, -22, 32, 34);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spot.completed ? '#77808c' : '#081018';
    ctx.fillRect(-10, -14, 20, 4);
    ctx.fillRect(-8, -4, 16, 4);
    if (!spot.completed) {
      ctx.strokeStyle = '#ffe86f';
      ctx.beginPath();
      ctx.arc(0, 0, 32 + Math.sin(state.elapsed * 5) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawTower(ctx: CanvasRenderingContext2D, state: GameState) {
  ctx.save();
  ctx.translate(state.towerPosition.x, state.towerPosition.y);
  ctx.globalAlpha = state.towerUnlocked ? 1 : 0.38;
  ctx.strokeStyle = state.towerUnlocked ? '#ff40e6' : '#596071';
  ctx.fillStyle = '#141829';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.lineTo(-34, 44);
  ctx.lineTo(34, 44);
  ctx.closePath();
  ctx.stroke();
  ctx.fillRect(-14, -32, 28, 76);
  ctx.fillStyle = state.towerUnlocked ? '#ffe86f' : '#596071';
  ctx.beginPath();
  ctx.arc(0, -78, 14 + Math.sin(state.elapsed * 8) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState) {
  const p = state.player.position;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f5ff';
  ctx.fillRect(-10, -22, 20, 28);
  ctx.fillStyle = '#1ef2d1';
  ctx.fillRect(-12, -8, 24, 9);
  ctx.fillStyle = '#ffe86f';
  ctx.fillRect(8, -6, 14, 8);
  ctx.fillStyle = '#10172c';
  ctx.beginPath();
  ctx.arc(0, -28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff40e6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawWraith(ctx: CanvasRenderingContext2D, state: GameState) {
  if (!state.wraith.active) return;
  const w = state.wraith;
  const jitter = Math.sin(w.pulse * 22) * 4;
  ctx.save();
  ctx.translate(w.position.x + jitter, w.position.y);
  ctx.globalAlpha = 0.88;
  ctx.shadowColor = '#ff40e6';
  ctx.shadowBlur = 24;
  ctx.fillStyle = w.stunned > 0 ? '#75ffe8' : '#12081d';
  ctx.strokeStyle = w.stunned > 0 ? '#75ffe8' : '#ff40e6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(25, -8);
  ctx.lineTo(16, 38);
  ctx.lineTo(-10, 50);
  ctx.lineTo(-24, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1ef2d1';
  ctx.fillRect(-12, -18, 24, 5);
  ctx.fillRect(-18, 4, 34, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-28 + i * 17, -34 + i * 20);
    ctx.lineTo(24 - i * 12, -22 + i * 19);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlashlightBeam(ctx: CanvasRenderingContext2D, origin: Vec2, facing: Vec2) {
  const angle = Math.atan2(facing.y, facing.x);
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 220, 0);
  beam.addColorStop(0, 'rgba(255,248,167,0.28)');
  beam.addColorStop(1, 'rgba(255,248,167,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(230, -88);
  ctx.lineTo(230, 88);
  ctx.lineTo(0, 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#101420';
  ctx.fillRect(x - 4, y - 38, 8, 44);
  ctx.fillStyle = '#ffe86f';
  ctx.beginPath();
  ctx.arc(x, y - 42, 8, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(x, y - 34, 6, x, y - 22, 75);
  glow.addColorStop(0, 'rgba(255,232,111,0.34)');
  glow.addColorStop(1, 'rgba(255,232,111,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 22, 75, 0, Math.PI * 2);
  ctx.fill();
}

function drawTrash(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#283040';
  ctx.fillRect(x - 14, y - 10, 28, 20);
  ctx.fillStyle = '#5d6472';
  ctx.fillRect(x - 18, y - 15, 36, 6);
}

function drawNeonSign(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  ctx.fillStyle = '#081018';
  ctx.strokeStyle = '#1ef2d1';
  ctx.lineWidth = 2;
  ctx.fillRect(x - 42, y - 16, 84, 32);
  ctx.strokeRect(x - 42, y - 16, 84, 32);
  ctx.fillStyle = '#ff40e6';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(label, x - 34, y + 4);
}

function drawBarrier(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#ff40e6';
  ctx.fillRect(x - 22, y - 8, 44, 16);
  ctx.strokeStyle = '#ffe86f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 8);
  ctx.lineTo(x + 18, y - 8);
  ctx.stroke();
}

function drawScreenEffects(ctx: CanvasRenderingContext2D, state: GameState, width: number, height: number) {
  if (state.proximity > 0) {
    ctx.fillStyle = `rgba(255, 33, 192, ${state.proximity * 0.16})`;
    ctx.fillRect(0, 0, width, height);
  }
  if (state.damageFlash > 0) {
    const dx = Math.sin(state.elapsed * 60) * 4 * state.damageFlash;
    ctx.fillStyle = `rgba(255, 45, 92, ${state.damageFlash * 0.22})`;
    ctx.fillRect(dx, 0, width, height);
  }
  if (state.glitchFlash > 0 || state.corruption > 65) {
    const alpha = Math.max(state.glitchFlash * 0.2, state.corruption > 65 ? 0.06 : 0);
    ctx.fillStyle = `rgba(44, 255, 220, ${alpha})`;
    for (let y = 0; y < height; y += 17) {
      ctx.fillRect(Math.sin(y + state.elapsed * 20) * 12, y, width, 2);
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
