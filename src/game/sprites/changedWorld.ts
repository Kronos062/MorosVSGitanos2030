import type { BiomeTheme } from '../../content/biomes';
import type { CorridorNode, RoomBounds, RoomNode } from '../types';

const ACTORS: Record<string, readonly string[]> = {
  changed_crawler: [
    '........2......', '....22.232.....', '...23323332....', '..1234343332...',
    '.1233345443321.', '123433343332321', '12.123333321.21', '1...1122211...1',
    '...121...121...', '..121.....121..',
  ],
  changed_beacon: [
    '......111......', '.....12221.....', '..1..12521..1..', '.1231245421321.',
    '123332455233321', '.1231244421321.', '..1..12221..1..', '.....12321.....',
    '......121......', '.......1.......',
  ],
  changed_carrier: [
    '....1222221....', '...123444321...', '..12344444321..', '.1234445444321.',
    '123444444443321', '123333443333321', '122121232121221', '.1..1234321..1.',
    '....1223221....', '...1231.1321...', '...111...111...',
  ],
  boss_changed_lightkeeper: [
    '......121......', '.....12321.....', '...112353211...', '..12234543221..',
    '.1234345434321.', '123433444334321', '.1234334334321.', '..12233233221..',
    '...123343321...', '...123333321...', '..1231...1321..', '..111.....111..',
  ],
  boss_changed_hollow_sun: [
    '...2..111..2...', '..23212321232..', '.2342344432432.', '234334555433432',
    '233345111543332', '.234451.154432.', '234345111543432', '233434555434332',
    '.2332344432332.', '..23212321232..', '...2..111..2...', '......232......',
  ],
};

const WARM = ['#38243d', '#805061', '#c57d68', '#f7bc7d', '#fff1be'];
const COLD = ['#262740', '#526488', '#809fc3', '#b2d8e6', '#f0f9ee'];

export function drawChangedActor(ctx: CanvasRenderingContext2D, id: string, time: number, flash: boolean): boolean {
  const rows = ACTORS[id];
  if (!rows) return false;
  const palette = id === 'changed_beacon' ? COLD : WARM;
  const hover = Math.floor(time * 10) % 4 === 1 ? 3 : 0;
  ctx.fillStyle = '#3a263f';
  ctx.fillRect(-18, 19, 36, 5);
  rows.forEach((row, i) => {
    for (let col = 0; col < row.length; col++) {
      if (row[col] === '.') continue;
      ctx.fillStyle = flash ? '#fff1be' : palette[Number(row[col]) - 1];
      ctx.fillRect(col * 4 - 30, i * 4 - 26 - hover, 4, 4);
    }
  });
  return true;
}

function visible(a: RoomBounds, b: RoomBounds): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h + 24 > b.y;
}

export function drawChangedTerrain(ctx: CanvasRenderingContext2D, theme: BiomeTheme,
  rooms: readonly RoomNode[], corridors: readonly CorridorNode[], view: RoomBounds,
) {
  ctx.fillStyle = '#45425d';
  ctx.fillRect(view.x, view.y, view.w, view.h);
  for (let row = Math.floor(view.y / 16) * 16; row < view.y + view.h; row += 16) {
    ctx.fillStyle = Math.floor(row / 16) % 4 === 0 ? '#584a63' : '#50475f';
    const drift = Math.abs(Math.floor(row / 16) * 27 % 130);
    for (let x = Math.floor(view.x / 130) * 130 - 130; x < view.x + view.w; x += 130) {
      ctx.fillRect(x + drift, row, 58, 3);
      ctx.fillRect(x + drift + 57, row + 3, 24, 2);
    }
  }
  for (const { bounds } of corridors) {
    if (!visible(bounds, view)) continue;
    const { x, y, w, h } = bounds;
    ctx.fillStyle = '#4d344d';
    ctx.fillRect(x, y + 9, w, h + 6);
    ctx.fillStyle = theme.wallFillColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = theme.corridorColor;
    ctx.fillRect(x + 7, y + 7, w - 14, h - 14);
    ctx.fillStyle = '#a57675';
    if (w >= h) {
      for (let i = 20; i < w - 12; i += 28) ctx.fillRect(x + i, y + 11, 3, h - 22);
    } else {
      for (let i = 20; i < h - 12; i += 28) ctx.fillRect(x + 11, y + i, w - 22, 3);
    }
  }
  for (const room of rooms) {
    if (!visible(room.bounds, view)) continue;
    const { x, y, w, h } = room.bounds;
    const lit = room.discovered || room.status !== 'locked';
    ctx.fillStyle = '#493248';
    ctx.fillRect(x + 11, y + 12, w - 22, h + 9);
    ctx.fillStyle = '#72505d';
    ctx.fillRect(x + 3, y + 8, w - 6, h + 4);
    ctx.fillStyle = lit ? theme.wallFillColor : '#765062';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lit ? theme.floorColor : '#584260';
    ctx.fillRect(x + 7, y + 7, w - 14, h - 14);
    if (!lit) continue;

    ctx.fillStyle = '#865d6b';
    for (let ty = 35; ty < h - 33; ty += 33) {
      ctx.fillRect(x + 13, y + ty, w - 26, 2);
      for (let tx = 45 + (ty % 2) * 22; tx < w - 25; tx += 58) {
        ctx.fillRect(x + tx, y + ty, 2, 31);
      }
    }
    ctx.fillStyle = '#6e4a60';
    for (const ix of [x + 95, x + w - 95]) {
      for (const iy of [y + 99, y + h - 99]) {
        ctx.fillRect(ix - 24, iy - 4, 48, 23);
        ctx.fillStyle = '#b37b70';
        ctx.fillRect(ix - 15, iy - 25, 30, 30);
        ctx.fillStyle = theme.primaryColor;
        ctx.fillRect(ix - 15, iy - 27, 30, 4);
        ctx.fillStyle = '#6e4a60';
        ctx.fillRect(ix - 4, iy - 20, 7, 18);
      }
    }
    const rim = room.kind === 'boss' ? 100 : room.kind === 'treasure' ? 65 : 48;
    const cx = x + w / 2, cy = y + h / 2;
    for (let offset = -rim; offset <= rim; offset += 7) {
      const span = Math.round(Math.sqrt(Math.max(0, rim ** 2 - offset ** 2)) / 7) * 7;
      ctx.fillStyle = '#673f59';
      ctx.fillRect(cx - span, cy + offset, span * 2, 7);
      ctx.fillStyle = theme.wallFillColor;
      ctx.fillRect(cx - span + 7, cy + offset, Math.max(0, (span - 7) * 2), 3);
    }
    ctx.fillStyle = theme.primaryColor;
    ctx.fillRect(cx - 18, cy - 3, 36, 6);
    ctx.fillRect(cx - 4, cy - 18, 8, 36);
    ctx.font = '16px Pixelify Sans, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(room.label.toUpperCase(), x + 24, y + 27);
  }
}

export function drawLighthouseDoor(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.fillStyle = '#4b2f48';
  ctx.fillRect(x - 25, y - 28, 50, 41);
  ctx.fillRect(x - 17, y - 37, 34, 9);
  ctx.fillStyle = '#c9907a';
  ctx.fillRect(x - 21, y - 25, 42, 33);
  ctx.fillRect(x - 13, y - 34, 26, 9);
  ctx.fillStyle = '#52394f';
  ctx.fillRect(x - 14, y - 23, 28, 32);
  ctx.fillStyle = Math.floor(time * 3) % 3 === 0 ? '#fff1b3' : '#f5bc87';
  ctx.fillRect(x - 3, y - 15, 6, 12);
  ctx.fillRect(x - 7, y - 12, 14, 5);
}
