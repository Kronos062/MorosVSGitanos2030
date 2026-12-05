import type { RoomBounds } from '../types';

function drawClock(ctx: CanvasRenderingContext2D, cx: number, cy: number, pixel: number, angle: number) {
  for (let row = -7; row <= 7; row++) {
    const span = Math.floor(Math.sqrt(56 - row * row));
    ctx.fillStyle = '#26363a';
    ctx.fillRect(cx - span * pixel, cy + row * pixel, (span * 2 + 1) * pixel, pixel);
    ctx.fillStyle = '#77a89e';
    ctx.fillRect(cx - span * pixel, cy + row * pixel, pixel, pixel);
    ctx.fillRect(cx + span * pixel, cy + row * pixel, pixel, pixel);
  }
  ctx.fillStyle = '#e5c887';
  for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) {
    ctx.fillRect(cx + dx * pixel, cy + dy * pixel, pixel, pixel);
  }
  for (let length = 0; length < 5; length++) {
    const x = Math.round(Math.cos(angle) * length);
    const y = Math.round(Math.sin(angle) * length);
    ctx.fillRect(cx + x * pixel, cy + y * pixel, pixel, pixel);
  }
  ctx.fillRect(cx, cy - 3 * pixel, pixel, pixel * 3);
}

export function drawMinutePortal(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const cx = Math.round(x), cy = Math.round(y);
  ctx.fillStyle = '#19252d';
  ctx.fillRect(cx - 29, cy - 30, 60, 59);
  ctx.fillStyle = '#426065';
  ctx.fillRect(cx - 23, cy - 24, 48, 47);
  drawClock(ctx, cx, cy, 3, -Math.PI * 2 * Math.floor(time * 10) / 18);
}

export function drawMinuteRoom(ctx: CanvasRenderingContext2D, { x, y, w, h }: RoomBounds) {
  ctx.fillStyle = '#171a28';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#4b6269';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#262e40';
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  for (const track of [y + 96, y + h - 96]) {
    ctx.fillStyle = '#445560';
    for (let plank = x + 24; plank < x + w - 28; plank += 30) {
      ctx.fillRect(plank, track - 14, 8, 28);
    }
    ctx.fillStyle = '#789697';
    ctx.fillRect(x + 18, track - 9, w - 36, 3);
    ctx.fillRect(x + 18, track + 6, w - 36, 3);
  }
  for (const px of [x + 76, x + w - 136]) {
    ctx.fillStyle = '#1b2933';
    ctx.fillRect(px - 4, y + 43, 66, 23);
    ctx.fillStyle = '#947a57';
    ctx.fillRect(px, y + 39, 58, 16);
    ctx.fillStyle = '#c6a575';
    ctx.fillRect(px + 2, y + 39, 54, 2);
    ctx.fillStyle = '#4d4140';
    ctx.fillRect(px + 5, y + 54, 4, 10);
    ctx.fillRect(px + 48, y + 54, 4, 10);
  }
  drawClock(ctx, x + w / 2, y + h / 2, 8, Math.PI / 3);
}

export function drawMinuteWarden(ctx: CanvasRenderingContext2D, time: number): true {
  ctx.fillStyle = '#26343a';
  ctx.fillRect(-28, -18, 56, 28);
  ctx.fillRect(-19, -25, 38, 42);
  ctx.fillStyle = '#8dabb0';
  ctx.fillRect(-28, -16, 8, 21);
  ctx.fillRect(20, -16, 8, 21);
  ctx.fillRect(-17, 9, 8, 8);
  ctx.fillRect(9, 9, 8, 8);
  drawClock(ctx, 0, -9, 2, Math.floor(time * 8) * Math.PI / 8);
  return true;
}
