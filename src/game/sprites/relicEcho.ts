import { RELIC_FAMILIES, type RelicFamily } from '../../content/relicFamilies';
import type { RoomBounds } from '../types';

function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, family: RelicFamily) {
  ctx.fillStyle = RELIC_FAMILIES[family].color;
  for (let row = -2; row <= 2; row++) {
    const half = 2 - Math.abs(row);
    ctx.fillRect(x - half * size, y + row * size, (2 * half + 1) * size, size);
  }
  ctx.fillStyle = '#ece0cf';
  ctx.fillRect(x, y, size, size);
}

export function drawEchoDoor(ctx: CanvasRenderingContext2D, x: number, y: number, family: RelicFamily) {
  ctx.fillStyle = '#232136';
  ctx.fillRect(x - 31, y - 23, 62, 49);
  ctx.fillStyle = '#655875';
  ctx.fillRect(x - 29, y - 21, 58, 5);
  ctx.fillRect(x - 29, y - 16, 5, 37);
  ctx.fillRect(x + 24, y - 16, 5, 37);
  ctx.fillStyle = '#40364e';
  ctx.fillRect(x - 23, y - 14, 46, 34);
  ctx.fillStyle = '#84758a';
  ctx.fillRect(x - 31, y + 20, 62, 5);
  for (const offset of [-15, 0, 15]) {
    ctx.fillStyle = '#594e69';
    ctx.fillRect(x + offset - 6, y - 18 - (offset === 0 ? 8 : 0), 12, offset === 0 ? 39 : 31);
    ctx.fillStyle = '#8f8097';
    ctx.fillRect(x + offset - 5, y - 19 - (offset === 0 ? 8 : 0), 10, 2);
    drawMark(ctx, x + offset, y - (offset === 0 ? 5 : 0), 2, family);
  }
}

export function drawEchoRoom(ctx: CanvasRenderingContext2D, { x, y, w, h }: RoomBounds, family: RelicFamily) {
  const centerX = x + w / 2;
  const centerY = y + h / 2;
  ctx.fillStyle = '#1c1b2b';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#675879';
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  ctx.fillStyle = '#2c283e';
  ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  for (let row = 28; row < h - 25; row += 32) {
    ctx.fillStyle = '#3a324b';
    ctx.fillRect(x + 15, y + row, w - 30, 2);
    for (let col = row % 3 === 0 ? 31 : 48; col < w - 20; col += 58) {
      ctx.fillRect(x + col, y + row, 2, 30);
    }
  }
  for (const side of [-1, 1]) {
    const pillarX = centerX + side * (w / 2 - 48);
    for (const pillarY of [y + 60, centerY, y + h - 60]) {
      ctx.fillStyle = '#201d30';
      ctx.fillRect(pillarX - 18, pillarY - 25, 36, 52);
      ctx.fillStyle = '#534764';
      ctx.fillRect(pillarX - 14, pillarY - 21, 28, 42);
      ctx.fillStyle = '#897591';
      ctx.fillRect(pillarX - 14, pillarY - 21, 28, 5);
      drawMark(ctx, pillarX, pillarY - 1, 3, family);
    }
  }
  ctx.fillStyle = '#212033';
  ctx.fillRect(centerX - 110, centerY - 40, 220, 80);
  ctx.fillStyle = '#655873';
  ctx.fillRect(centerX - 105, centerY - 35, 210, 70);
  ctx.fillStyle = '#352d49';
  ctx.fillRect(centerX - 100, centerY - 30, 200, 60);
  for (const offset of [-67, 0, 67]) drawMark(ctx, centerX + offset, centerY - 2, 7, family);
}
