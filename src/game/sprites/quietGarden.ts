import { gardenCluePositions, gardenConsolePosition, gardenGuidePosition, gardenPedestals, type GardenSeal } from '../quietGarden';
import type { RoomBounds } from '../types';
import { GARDEN_PET_ID, getPet } from '../../content/pets';
import { drawPetSprite } from './petSprites';

function drawSeal(ctx: CanvasRenderingContext2D, seal: GardenSeal, x: number, y: number) {
  const tone = ctx.fillStyle;
  for (let row = -3; row <= 3; row++) {
    const span = seal === 'rombo' ? 3 - Math.abs(row) : seal === 'triángulo' ? Math.floor((row + 3) / 2)
      : seal === 'cuadrado' ? 3 : Math.floor(Math.sqrt(12 - row * row));
    ctx.fillStyle = tone;
    ctx.fillRect(x - span * 3, y + row * 3, (span * 2 + 1) * 3, 3);
    if (seal === 'luna' && Math.abs(row) < 3) {
      ctx.fillStyle = '#354c42';
      ctx.fillRect(x, y + row * 3, (span + 1) * 3, 3);
    }
  }
  ctx.fillStyle = tone;
}

export function drawQuietGarden(ctx: CanvasRenderingContext2D, bounds: RoomBounds, sequence: readonly GardenSeal[],
  readClues: ReadonlySet<number>, completed: boolean, failed: boolean, time: number) {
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
  for (const gx of [cx - 178, cx + 126]) {
    ctx.fillStyle = '#243a37';
    ctx.fillRect(gx, y + 22, 52, 33);
    ctx.fillStyle = '#abc6ac';
    ctx.fillRect(gx + 4, y + 25, 44, 3);
    for (let pane = 0; pane < 4; pane++) {
      ctx.fillStyle = pane % 2 ? '#527a74' : '#739e91';
      ctx.fillRect(gx + 5 + pane * 11, y + 31, 8, 18);
      ctx.fillStyle = '#9db7a1';
      ctx.fillRect(gx + 6 + pane * 11, y + 32, 2, 8);
    }
  }
  ctx.fillStyle = '#243e3f';
  ctx.fillRect(cx - 211, cy + 56, 422, 6);
  ctx.fillRect(cx - 214, cy - 13, 6, 73);
  ctx.fillRect(cx + 208, cy - 13, 6, 73);
  const desk = gardenConsolePosition(bounds);
  ctx.fillStyle = '#1e3534';
  ctx.fillRect(desk.x - 104, desk.y - 12, 208, 38);
  ctx.fillStyle = completed ? '#b7d98f' : failed ? '#bd8274' : '#779989';
  ctx.fillRect(desk.x - 104, desk.y - 12, 208, 3);
  for (let i = 0; i < 5; i++) {
    const slot = desk.x + (i - 2) * 38;
    ctx.fillStyle = '#354c42';
    ctx.fillRect(slot - 14, desk.y - 6, 28, 26);
    const seal = sequence[i];
    if (!seal) continue;
    ctx.fillStyle = '#eafbc3';
    drawSeal(ctx, seal, slot, desk.y + 5);
  }
  gardenCluePositions(bounds).forEach(({ index, x: px, y: py }) => {
    ctx.fillStyle = '#203b3a';
    ctx.fillRect(px - 19, py - 10, 38, 23);
    ctx.fillStyle = readClues.has(index) ? '#d4c598' : '#a9ac8a';
    ctx.fillRect(px - 14, py - 11, 28, 15);
    ctx.fillStyle = '#596956';
    for (let row = 0; row < 3; row++) ctx.fillRect(px - 10, py - 8 + row * 4, 17 + (row % 2) * 3, 1);
  });
  for (const { seal, x: sx, y: sy } of gardenPedestals(bounds)) {
    ctx.fillStyle = '#23343a';
    ctx.fillRect(sx - 23, sy - 15, 49, 37);
    ctx.fillStyle = '#648677';
    ctx.fillRect(sx - 19, sy - 16, 40, 29);
    ctx.fillStyle = '#354c42';
    ctx.fillRect(sx - 13, sy - 11, 27, 24);
    ctx.fillStyle = sequence.includes(seal) ? '#f0f9cb' : '#a1c4ab';
    drawSeal(ctx, seal, sx, sy - 2);
  }
  if (readClues.size && !completed) {
    const guide = gardenGuidePosition(bounds);
    const bob = Math.round(Math.sin(time * 2.8) * 2);
    ctx.fillStyle = '#243b36';
    ctx.fillRect(guide.x - 15, guide.y + 7, 30, 5);
    ctx.fillStyle = '#2c2238';
    ctx.fillRect(guide.x - 13, guide.y - 15 + bob, 26, 19);
    ctx.fillRect(guide.x - 9, guide.y - 29 + bob, 18, 19);
    ctx.fillStyle = '#342945';
    ctx.fillRect(guide.x - 7, guide.y - 31 + bob, 14, 4);
    ctx.fillRect(guide.x - 10, guide.y - 25 + bob, 3, 12);
    ctx.fillStyle = '#15141f';
    ctx.fillRect(guide.x - 5, guide.y - 23 + bob, 10, 9);
    ctx.fillStyle = '#7d6a80';
    ctx.fillRect(guide.x - 4, guide.y - 18 + bob, 8, 1);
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
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = ['#40604b', '#759061', '#a8bb76'][i % 3];
      ctx.fillRect(x + side * (19 + i % 2 * 4) - 3, y - 20 + i * 6, 7, 3);
    }
  }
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
