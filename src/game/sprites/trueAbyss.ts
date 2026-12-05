import type { RoomBounds } from '../types';
import { drawEventNpcFigure } from './eventNpcs';

export function abyssThronePosition({ x, y, w }: RoomBounds) {
  return { x: x + w / 2, y: y + 100 };
}

export function drawAbyssGate(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const rows = ['#290f42', '#512677', '#7b3db3', '#995ad8', '#512677'];
  for (let row = -5; row <= 5; row++) {
    const half = 30 - Math.floor(row * row / 2);
    const shear = Math.round(Math.sin(time * 6 + row) * 4);
    ctx.fillStyle = '#100a1a';
    ctx.fillRect(x - half + shear - 3, y + row * 5, half * 2 + 6, 5);
    ctx.fillStyle = rows[(row + Math.floor(time * 9) + 10) % rows.length];
    ctx.fillRect(x - half + shear, y + row * 5, half * 2, 4);
  }
  for (let i = 0; i < 13; i++) {
    const phase = (time * .45 + i * .12) % 1;
    ctx.fillStyle = i % 2 ? '#0c0810' : '#c583ff';
    ctx.fillRect(x + Math.round(Math.sin(i * 3 + time) * (26 + phase * 14)), y + Math.round(20 - phase * 47), 2 + i % 3, 3);
  }
}

export function drawTrueAbyss(ctx: CanvasRenderingContext2D, bounds: RoomBounds, time: number, revealed: boolean, returned = false) {
  const { x, y, w, h } = bounds;
  ctx.fillStyle = '#09060e';
  ctx.fillRect(x - 1800, y - 1000, w + 3600, h + 2000);
  for (const edge of [x - 76, x + w + 23]) {
    for (let i = 0; i < 13; i++) {
      const px = edge + i % 3 * 28;
      const py = y + i * 36 + Math.round(Math.sin(time + i) * 7);
      ctx.fillStyle = '#21142d';
      ctx.fillRect(px, py, 18 + i % 4 * 3, 5 + i % 4);
      ctx.fillStyle = '#43295b';
      ctx.fillRect(px + 2, py - 2, 14, 2);
    }
  }
  ctx.fillStyle = '#462f62';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#20192c';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  for (let row = 28; row < h - 20; row += 32) {
    ctx.fillStyle = '#2c223a';
    ctx.fillRect(x + 12, y + row, w - 24, 2);
    for (let col = row % 3 === 0 ? 42 : 62; col < w - 18; col += 55) {
      ctx.fillRect(x + col, y + row, 2, 27);
    }
  }
  const throne = abyssThronePosition(bounds);
  const tx = throne.x, ty = throne.y;
  ctx.fillStyle = '#352640';
  ctx.fillRect(tx - 76, ty + 11, 152, 8);
  ctx.fillRect(tx - 91, ty + 21, 182, 7);
  ctx.fillStyle = '#0f0b17';
  ctx.fillRect(tx - 28, ty - 69, 56, 79);
  ctx.fillRect(tx - 33, ty - 50, 66, 58);
  ctx.fillStyle = '#644884';
  ctx.fillRect(tx - 26, ty - 65, 52, 4);
  ctx.fillRect(tx - 25, ty - 61, 4, 44);
  ctx.fillRect(tx + 21, ty - 61, 4, 44);
  ctx.fillStyle = '#2e2043';
  ctx.fillRect(tx - 18, ty - 59, 36, 61);
  ctx.fillStyle = '#dfaf53';
  ctx.fillRect(tx + 30, ty + 21, 18, 5);
  for (const offset of [30, 37, 45]) ctx.fillRect(tx + offset, ty + 17, 3, 4);
  if (revealed && !returned) {
    drawEventNpcFigure(ctx, 'merchant_bot', tx, ty + 9, 60);
  } else if (!returned) {
    ctx.fillStyle = '#23142e';
    ctx.fillRect(tx - 10, ty - 42, 20, 33);
    ctx.fillRect(tx - 16, ty - 23, 32, 23);
  }
  for (let i = 0; i < 18; i++) {
    const p = (i * .17 + time * .52) % 1;
    ctx.fillStyle = ['#40235c', '#6f3a98', '#b071dd'][i % 3];
    ctx.fillRect(tx + Math.round(Math.sin(i * 1.94 + time) * (17 + p * 19)), ty - Math.round(p * 61), 2 + i % 3, 2);
  }
}
