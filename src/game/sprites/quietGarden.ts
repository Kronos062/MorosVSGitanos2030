import { gardenPedestals, GARDEN_ORDER, type GardenSeal } from '../quietGarden';
import type { RoomBounds } from '../types';
import { GARDEN_PET_ID, getPet } from '../../content/pets';
import { drawPetSprite } from './petSprites';

function drawSeal(ctx: CanvasRenderingContext2D, seal: GardenSeal, x: number, y: number) {
  for (let row = -3; row <= 3; row++) {
    const span = seal === 'rombo' ? 3 - Math.abs(row) : seal === 'triángulo' ? Math.floor((row + 3) / 2) : 3;
    ctx.fillRect(x - span * 3, y + row * 3, (span * 2 + 1) * 3, 3);
  }
}

export function drawQuietGarden(ctx: CanvasRenderingContext2D, bounds: RoomBounds, progress: number) {
  const { x, y, w, h } = bounds;
  const cx = x + w / 2, cy = y + h / 2;
  ctx.fillStyle = '#192c2c';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#598277';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#304e46';
  ctx.fillRect(x + 13, y + 13, w - 26, h - 26);
  for (let row = 28; row < h - 22; row += 32) {
    ctx.fillStyle = '#48655a';
    ctx.fillRect(x + 18, y + row, w - 36, 2);
    for (let col = row % 3 === 0 ? 45 : 28; col < w - 22; col += 55) {
      ctx.fillRect(x + col, y + row, 2, 29);
    }
  }
  for (const ax of [x + 38, x + w - 106]) {
    for (const ay of [y + 53, y + h - 145]) {
      ctx.fillStyle = '#223b38';
      ctx.fillRect(ax, ay, 68, 96);
      ctx.fillStyle = '#608877';
      ctx.fillRect(ax + 4, ay + 4, 60, 4);
      for (let growth = 0; growth < 8; growth++) {
        const px = ax + 10 + (growth * 17) % 46;
        const py = ay + 13 + growth * 10;
        ctx.fillStyle = growth % 2 ? '#8bb08a' : '#527d67';
        ctx.fillRect(px - 5, py + 4, 16, 5);
        ctx.fillRect(px, py, 5, 14);
        if (growth % 3 === 0) {
          ctx.fillStyle = '#e2c89b';
          ctx.fillRect(px + 1, py - 1, 3, 4);
        }
      }
    }
  }
  ctx.fillStyle = '#223b38';
  ctx.fillRect(cx - 118, cy - 114, 236, 51);
  ctx.fillStyle = '#88b099';
  ctx.fillRect(cx - 118, cy - 114, 236, 3);
  ctx.fillStyle = '#c9e6ce';
  ctx.font = '17px Pixelify Sans, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Lee de izquierda a derecha', cx, cy - 118);
  GARDEN_ORDER.forEach((seal, index) => {
    ctx.fillStyle = index < progress ? '#eafbc3' : '#9ebea6';
    drawSeal(ctx, seal, cx + (index - 1) * 63, cy - 91);
  });
  for (const { seal, x: sx, y: sy } of gardenPedestals(bounds)) {
    ctx.fillStyle = '#23343a';
    ctx.fillRect(sx - 23, sy - 15, 49, 37);
    ctx.fillStyle = '#6e9989';
    ctx.fillRect(sx - 19, sy - 16, 40, 29);
    ctx.fillStyle = GARDEN_ORDER.indexOf(seal) < progress ? '#f0f9cb' : '#2c4a46';
    drawSeal(ctx, seal, sx, sy - 2);
  }
}

export function drawGardenDoor(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#203b3a';
  ctx.fillRect(x - 24, y - 25, 50, 49);
  ctx.fillStyle = '#739d86';
  ctx.fillRect(x - 20, y - 22, 42, 4);
  ctx.fillRect(x - 19, y + 17, 40, 5);
  for (let bar = -15; bar <= 17; bar += 8) ctx.fillRect(x + bar, y - 19, 3, 38);
  ctx.fillStyle = '#c5dfb3';
  ctx.fillRect(x - 5, y - 3, 12, 4);
}

export function drawGardenDiplomaCase(ctx: CanvasRenderingContext2D, x: number, y: number, unsealed: boolean, time: number) {
  ctx.fillStyle = '#263436';
  ctx.fillRect(x - 29, y + 16, 58, 8);
  ctx.fillStyle = '#382e37';
  ctx.fillRect(x - 26, y - 15, 52, 34);
  ctx.fillStyle = '#46625b';
  ctx.fillRect(x - 21, y - 12, 42, 24);
  const pet = getPet(GARDEN_PET_ID);
  if (pet) drawPetSprite(ctx, pet, x, y, time);
  ctx.fillStyle = '#80684e';
  ctx.fillRect(x - 24, y + 12, 48, 5);
  ctx.fillStyle = unsealed ? '#d2b37c' : '#987b55';
  ctx.fillRect(x - 23, y - 13, 46, 2);
  ctx.fillRect(x - 23, y - 11, 2, 23);
  ctx.fillRect(x + 21, y - 11, 2, 23);
  if (!unsealed) {
    ctx.fillStyle = '#85a99b';
    ctx.fillRect(x - 20, y - 10, 7, 2);
    ctx.fillRect(x - 20, y - 8, 2, 3);
    ctx.fillStyle = '#f6c784';
    ctx.fillRect(x - 3, y + 13, 6, 4);
  }
}
