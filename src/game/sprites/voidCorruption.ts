import type { RoomNode } from '../types';

const CREATURES: Record<string, readonly string[]> = {
  void_splitter: [
    '...l.......l...',
    '..lml.....lml..',
    '..dmmdddddmmd..',
    '...dmmmmmmmd...',
    '..dmmhmmmhmmd..',
    '.dmdmmmcmmdmd..',
    'dmd.dmdmdmd.dmd',
    'dm..dmmmmmd..md',
    '.d...ddddd...d.',
    '....dml.lmd....',
    '...dld...dld...',
    '...dd.....dd...',
  ],
  void_lantern: [
    '......ddd......',
    '....ddmmldd....',
    '...dmlllllmd...',
    '..dmlhccchlmd..',
    '..dmlhccchlmd..',
    '.dmddlhhhlddmd.',
    'dml..dmmmd..lmd',
    '.dd...dmd...dd.',
    '.....dmlmd.....',
    '.....ddldd.....',
    '.......d.......',
  ],
};

const COLORS: Record<string, string> = {
  d: '#170f26', m: '#563877', l: '#9261bd', h: '#d1a0f4', c: '#fff0ff',
};

export function drawVoidCreature(ctx: CanvasRenderingContext2D, id: string, time: number, flash: boolean): boolean {
  const rows = CREATURES[id];
  if (!rows) return false;
  const y = Math.floor(time * 7) % 4 === 1 ? -23 : -20;
  ctx.fillStyle = '#1c1029';
  ctx.fillRect(-18, 12, 36, 5);
  rows.forEach((row, i) => {
    for (let col = 0; col < row.length; col++) {
      const shade = row[col];
      if (shade === '.') continue;
      ctx.fillStyle = flash && shade !== 'd' ? '#fff0ff' : COLORS[shade];
      ctx.fillRect(col * 3 - 22, y + i * 3, 3, 3);
    }
  });
  return true;
}

export function drawCorruptedRoom(ctx: CanvasRenderingContext2D, room: RoomNode) {
  const { x, y, w, h } = room.bounds;
  const sanctum = room.voidVariant === 'sanctum';
  ctx.fillStyle = '#140f20';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#352748';
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  ctx.fillStyle = '#21192e';
  ctx.fillRect(x + 12, y + 12, w - 24, h - 24);

  for (let row = 28; row < h - 28; row += 40) {
    const inset = Math.floor(row / 40) % 2 ? 20 : 0;
    for (let col = 28; col < w - 72; col += 80) {
      ctx.fillStyle = (col + row + room.id) % 3 ? '#292038' : '#302241';
      ctx.fillRect(x + col + inset, y + row, 40, 4);
      ctx.fillRect(x + col + inset, y + row, 4, 16);
    }
  }
  for (const [px, py, dir] of [[.22, .28, 1], [.72, .68, -1], [.58, .24, 1]]) {
    const ox = Math.round(x + w * px);
    const oy = Math.round(y + h * py);
    for (let step = 0; step < 12; step++) {
      const bx = ox + step * 12 * dir;
      const by = oy + step * 8 + Math.floor(step / 3) * 5;
      ctx.fillStyle = '#120e1c';
      ctx.fillRect(bx - 3, by - 3, 24, 16);
      ctx.fillStyle = step % 3 === 0 ? '#a263c8' : '#5a3d79';
      ctx.fillRect(bx, by, 16, 5);
      ctx.fillRect(bx + (dir === 1 ? 12 : 0), by, 4, 10);
    }
  }
  if (sanctum) {
    ctx.fillStyle = '#765196';
    ctx.fillRect(x + w / 2 - 54, y + h / 2 - 54, 108, 108);
    ctx.fillStyle = '#261b35';
    ctx.fillRect(x + w / 2 - 50, y + h / 2 - 50, 100, 100);
    ctx.fillStyle = '#594274';
    ctx.fillRect(x + w / 2 - 26, y + h / 2 - 6, 52, 12);
    ctx.fillRect(x + w / 2 - 6, y + h / 2 - 26, 12, 52);
  }
}

export function drawVoidPortal(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const frame = Math.floor(time * 10);
  for (let row = -5; row <= 5; row++) {
    const width = 12 + (5 - Math.abs(row)) * 6;
    ctx.fillStyle = '#160e22';
    ctx.fillRect(x - width / 2 - 4, y + row * 6, width + 8, 6);
    ctx.fillStyle = row % 3 === frame % 3 ? '#cf92f7' : '#6f429e';
    ctx.fillRect(x - width / 2, y + row * 6 + 1, width, 4);
    if (Math.abs(row) <= 3) {
      ctx.fillStyle = '#2c1a44';
      ctx.fillRect(x - width / 2 + 5, y + row * 6, width - 10, 7);
    }
  }
  ctx.fillStyle = '#f0d4ff';
  for (let i = 0; i < 4; i++) {
    const step = (frame + i * 3) % 11;
    ctx.fillRect(x - 15 + i * 9, y + 26 - step * 5, 3, 3);
  }
}
