import { WEAPON_LEGACIES, type WeaponLegacyKind } from '../../content/weaponLegacies';
import type { RoomBounds } from '../types';

export function drawForgeDoor(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = '#191314';
  ctx.fillRect(x - 34, y - 28, 68, 51);
  ctx.fillStyle = '#866759';
  ctx.fillRect(x - 32, y - 36, 64, 10);
  ctx.fillRect(x - 33, y - 26, 8, 41);
  ctx.fillRect(x + 25, y - 26, 8, 41);
  ctx.fillStyle = '#503831';
  ctx.fillRect(x - 24, y - 26, 48, 40);
  ctx.fillStyle = '#684b40';
  for (const offset of [-22, -9, 5, 18]) ctx.fillRect(x + offset, y - 24, 4, 36);
  ctx.fillStyle = '#251b1b';
  ctx.fillRect(x - 2, y - 26, 4, 40);
  ctx.fillRect(x - 25, y + 6, 50, 5);
  ctx.fillStyle = color;
  for (const offset of [-17, 0, 17]) {
    ctx.fillRect(x + offset - 3, y - 19, 6, 10);
    ctx.fillRect(x + offset - 5, y - 17, 10, 6);
  }
  ctx.fillStyle = '#a27a62';
  ctx.fillRect(x - 35, y + 15, 70, 5);
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#3a2729';
    ctx.fillRect(x + side * 37 - 4, y - 10, 8, 24);
    ctx.fillStyle = '#e07945';
    ctx.fillRect(x + side * 37 - 2, y - 5, 4, 17);
    ctx.fillStyle = '#ffc67c';
    ctx.fillRect(x + side * 37 - 1, y - 3, 2, 10);
  }
}

export function drawForgeRoom(ctx: CanvasRenderingContext2D, bounds: RoomBounds, legacy: WeaponLegacyKind) {
  const { x, y, w, h } = bounds;
  const centerX = x + w / 2;
  ctx.fillStyle = '#21191d';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#65514c';
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  ctx.fillStyle = '#33282a';
  ctx.fillRect(x + 13, y + 13, w - 26, h - 26);
  for (let row = 28; row < h - 22; row += 30) {
    ctx.fillStyle = '#453638';
    ctx.fillRect(x + 17, y + row, w - 34, 2);
    for (let col = row % 4 === 0 ? 34 : 58; col < w - 22; col += 55) {
      ctx.fillRect(x + col, y + row, 2, 27);
    }
  }
  ctx.fillStyle = '#21191d';
  ctx.fillRect(centerX - 80, y + 26, 160, 74);
  ctx.fillStyle = '#725043';
  ctx.fillRect(centerX - 70, y + 34, 140, 50);
  ctx.fillStyle = '#412825';
  ctx.fillRect(centerX - 58, y + 43, 116, 35);
  for (let i = 0; i < 13; i++) {
    const height = 6 + (i * 17) % 23;
    ctx.fillStyle = i % 3 === 0 ? '#ffb05f' : '#dc633a';
    ctx.fillRect(centerX - 51 + i * 8, y + 77 - height, 7, height);
  }
  ctx.fillStyle = '#f99348';
  ctx.fillRect(centerX - 57, y + 77, 114, 4);
  for (const side of [-1, 1]) {
    const anvilX = centerX + side * (w / 2 - 94);
    for (const anvilY of [y + 96, y + h - 95]) {
      ctx.fillStyle = '#241b1e';
      ctx.fillRect(anvilX - 42, anvilY - 12, 84, 36);
      ctx.fillStyle = '#65504c';
      ctx.fillRect(anvilX - 26, anvilY + 9, 52, 11);
      ctx.fillStyle = '#837e85';
      ctx.fillRect(anvilX - 31, anvilY - 6, 62, 7);
      ctx.fillStyle = '#514d57';
      ctx.fillRect(anvilX - 22, anvilY + 1, 44, 8);
      ctx.fillRect(anvilX - 9, anvilY + 9, 18, 7);
    }
  }
  Object.entries(WEAPON_LEGACIES).forEach(([kind, theme], index) => {
    const plateX = centerX - 75 + index * 30;
    ctx.fillStyle = '#201719';
    ctx.fillRect(plateX - 11, y + 103, 22, 16);
    ctx.fillStyle = kind === legacy ? theme.color : '#695352';
    ctx.fillRect(plateX - 5, y + 108, 10, 6);
    ctx.fillRect(plateX - 2, y + 106, 4, 10);
  });
}
