import type { BiomeTheme } from '../../content/biomes';
import type { ChestEntity, CorridorNode, RoomBounds, RoomNode } from '../types';

const ACTORS: Record<string, { palette: readonly string[]; rows: readonly string[] }> = {
  dimension_shard: {
    palette: ['#14252c', '#396d69', '#77b8a7', '#b6e4cc', '#fff1be'],
    rows: [
      '......11.......', '.....1231......', '....123431.....', '...12234321....',
      '..1223553221...', '..1233433221...', '...12232331....', '....1123211....',
      '...12.111.21...', '..123.....321..', '..11.......11..',
    ],
  },
  dimension_echo: {
    palette: ['#251c2c', '#6b464b', '#a97963', '#e7aa7b', '#fff0af'],
    rows: [
      '......111......', '.....12321.....', '..11233433211..', '.1233455543210.',
      '122344555443221', '.123345554321..', '..11234432111..', '....123321.....',
      '.....1221......', '......11.......',
    ],
  },
  dimension_husk: {
    palette: ['#211b35', '#594278', '#8365ad', '#be9bdf', '#fff0c4'],
    rows: [
      '.....11.11.....', '....1231321....', '...124434421...', '...123545321...',
      '..12234443221..', '.1321223221231.', '123312222213321', '122.1233321.221',
      '.1..1234321..1.', '....1221221....', '...1231.1321...', '...111...111...',
    ],
  },
  boss_dimension_warden: {
    palette: ['#241b2d', '#655362', '#998184', '#e9b888', '#fff0c4'],
    rows: [
      '....1.....1....', '...13.111.31...', '..13412421431..', '.1341345431431.',
      '123122454221321', '132123454321231', '13.123454321.31', '1..123444321..1',
      '...123222321...', '....1233321....', '...121242121...', '..1231.1.1321..',
      '..111.....111..',
    ],
  },
};

export function drawDimensionActor(ctx: CanvasRenderingContext2D, id: string, time: number, flash: boolean): boolean {
  const art = ACTORS[id];
  if (!art) return false;
  const y = -24 + (Math.floor(time * 8) % 4 === 1 ? -2 : 0);
  ctx.fillStyle = '#171521';
  ctx.fillRect(-21, 12, 42, 5);
  art.rows.forEach((row, i) => {
    for (let column = 0; column < row.length; column++) {
      const tone = Number(row[column]) - 1;
      if (tone < 0 || Number.isNaN(tone)) continue;
      ctx.fillStyle = flash && tone > 0 ? '#fff5db' : art.palette[tone];
      ctx.fillRect(column * 4 - 30, y + i * 4, 4, 4);
    }
  });
  return true;
}

function inView(bounds: RoomBounds, view: RoomBounds): boolean {
  return bounds.x < view.x + view.w && bounds.y < view.y + view.h &&
    bounds.x + bounds.w > view.x && bounds.y + bounds.h > view.y;
}

export function drawDimensionTerrain(ctx: CanvasRenderingContext2D, theme: BiomeTheme,
  rooms: readonly RoomNode[], corridors: readonly CorridorNode[], view: RoomBounds,
) {
  ctx.fillStyle = '#10121e';
  ctx.fillRect(view.x, view.y, view.w, view.h);
  ctx.fillStyle = '#24283a';
  for (let y = Math.floor(view.y / 72) * 72; y < view.y + view.h; y += 72) {
    for (let x = Math.floor(view.x / 104) * 104; x < view.x + view.w; x += 104) {
      ctx.fillRect(x + Math.abs(y % 44), y + Math.abs(x % 38), 3, 3);
    }
  }
  for (const { bounds } of corridors) {
    if (!inView(bounds, view)) continue;
    const { x, y, w, h } = bounds;
    ctx.fillStyle = theme.wallFillColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = theme.corridorColor;
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = theme.wallFillColor;
    if (w >= h) {
      for (let col = 18; col < w - 20; col += 42) ctx.fillRect(x + col, y + h / 2 - 3, 18, 6);
    } else {
      for (let row = 18; row < h - 20; row += 42) ctx.fillRect(x + w / 2 - 3, y + row, 6, 18);
    }
  }
  for (const room of rooms) {
    if (!inView(room.bounds, view)) continue;
    const { x, y, w, h } = room.bounds;
    const lit = room.discovered || room.status !== 'locked';
    ctx.fillStyle = theme.wallFillColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lit ? theme.floorColor : theme.corridorColor;
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    if (!lit) continue;

    const tile = room.kind === 'boss' ? 100 : room.kind === 'treasure' ? 52 : 76;
    for (let row = 32; row < h - 35; row += tile) {
      const offset = (Math.floor(row / tile) % 2) * 12;
      for (let col = 24; col < w - 53; col += tile) {
        const tx = x + col + offset, ty = y + row;
        const wear = (col * 5 + row * 3 + room.id * 11) % 17;
        ctx.fillStyle = theme.corridorColor;
        ctx.fillRect(tx, ty, 34 + wear, 3);
        ctx.fillRect(tx, ty, 3, 24 + wear);
        ctx.save();
        ctx.globalAlpha = .3;
        ctx.fillStyle = theme.wallFillColor;
        ctx.fillRect(tx + 4, ty + 5, 23 + wear, 2);
        ctx.fillRect(tx + 5, ty + 8, 12, 4);
        ctx.fillRect(tx + 28, ty + 23, 9, 3);
        if (wear < 7) {
          ctx.fillStyle = theme.primaryColor;
          ctx.fillRect(tx + 12, ty + 18, 5, 2);
          ctx.fillRect(tx + 17, ty + 20, 3, 2);
        }
        ctx.restore();
      }
    }
    ctx.fillStyle = theme.corridorColor;
    for (const [left, top] of [[true, true], [false, true], [true, false], [false, false]]) {
      const ledgeX = left ? x + 12 : x + w - 144;
      const ledgeY = top ? y + 38 : y + h - 58;
      ctx.fillRect(ledgeX, ledgeY, 132, 20);
      ctx.fillStyle = theme.wallFillColor;
      ctx.fillRect(ledgeX + 4, ledgeY + 2, 124, 5);
      ctx.fillRect(ledgeX + 8, ledgeY + 11, 34, 3);
      ctx.fillRect(ledgeX + 90, ledgeY + 11, 34, 3);
      ctx.fillStyle = theme.corridorColor;
    }
    const centerX = x + w / 2, centerY = y + h / 2;
    const altar = room.kind === 'boss' ? 200 : 112;
    ctx.fillStyle = theme.wallFillColor;
    ctx.fillRect(centerX - altar / 2, centerY - altar / 2, altar, altar);
    ctx.fillStyle = theme.corridorColor;
    ctx.fillRect(centerX - altar / 2 + 5, centerY - altar / 2 + 5, altar - 10, altar - 10);
    for (const [px, py] of [[.14, .16], [.86, .16], [.14, .84], [.86, .84]]) {
      const pillarX = Math.floor(x + w * px);
      const pillarY = Math.floor(y + h * py);
      ctx.fillStyle = theme.corridorColor;
      ctx.fillRect(pillarX - 20, pillarY - 5, 40, 24);
      ctx.fillStyle = theme.wallFillColor;
      ctx.fillRect(pillarX - 12, pillarY - 18, 24, 28);
      ctx.fillStyle = theme.primaryColor;
      ctx.fillRect(pillarX - 4, pillarY - 14, 8, 10);
      ctx.fillRect(pillarX - 14, pillarY - 20, 28, 2);
      ctx.fillStyle = '#e3ead9';
      ctx.fillRect(pillarX - 2, pillarY - 12, 2, 5);
    }
    ctx.fillStyle = theme.primaryColor;
    ctx.fillRect(centerX - 13, centerY - 3, 26, 6);
    ctx.fillRect(centerX - 3, centerY - 13, 6, 26);
    for (const side of [-1, 1]) {
      for (let step = 0; step < 3; step++) {
        ctx.fillRect(centerX + side * (21 + step * 6) - 2, centerY - 2 - step * 4, 4, 4);
      }
    }
    ctx.font = '16px Pixelify Sans, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(room.label.toUpperCase(), x + 24, y + 28);
  }
}

export function drawDimensionCache(ctx: CanvasRenderingContext2D, chest: ChestEntity) {
  const x = Math.round(chest.x), y = Math.round(chest.y);
  ctx.fillStyle = '#191628';
  ctx.fillRect(x - 24, y - 11, 48, 25);
  ctx.fillStyle = '#514960';
  ctx.fillRect(x - 19, y - 10, 38, 20);
  ctx.fillStyle = chest.color;
  ctx.fillRect(x - 16, y + 5, 32, 3);
  if (chest.opened) {
    ctx.fillStyle = '#262235';
    ctx.fillRect(x - 15, y - 8, 30, 11);
    return;
  }
  ctx.fillRect(x - 13, y - 11, 26, 5);
  ctx.fillRect(x - 4, y - 6, 8, 9);
  ctx.fillStyle = '#fff0c4';
  ctx.fillRect(x - 2, y - 5, 4, 4);
}
