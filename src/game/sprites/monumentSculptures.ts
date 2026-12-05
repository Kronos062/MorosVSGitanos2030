import type { Monument } from '../../content/monuments';

type Surface = CanvasRenderingContext2D;
const DARK = '#26232b';
const SHADE = '#47414b';
const MID = '#79717a';
const LIGHT = '#aaa0a0';
const EDGE = '#d7c8b7';

function block(ctx: Surface, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// Rasterize each sculpted facet on the same integer grid as the game's other sprites.
function facet(ctx: Surface, color: string, ...points: number[]) {
  const rows = points.filter((_, i) => i % 2 === 1);
  ctx.fillStyle = color;
  for (let y = Math.min(...rows); y < Math.max(...rows); y++) {
    const crossings: number[] = [];
    for (let i = 0; i < points.length; i += 2) {
      const next = (i + 2) % points.length;
      const y1 = points[i + 1], y2 = points[next + 1];
      if (y + .5 < Math.min(y1, y2) || y + .5 >= Math.max(y1, y2)) continue;
      crossings.push(points[i] + (y + .5 - y1) * (points[next] - points[i]) / (y2 - y1));
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const x = Math.ceil(crossings[i]);
      const w = Math.ceil(crossings[i + 1]) - x;
      if (w > 0) ctx.fillRect(x, y, w, 1);
    }
  }
}

function figure(ctx: Surface, x: number, attire: 'robe' | 'armor', face: 'stone' | 'hood', accent: string) {
  ctx.save();
  ctx.translate(x, 0);
  facet(ctx, DARK, -6, 9, 2, 7, 8, 11, 9, 21, 17, 26, 19, 40, 14, 43, 16, 51, -15, 51, -13, 43, -18, 40, -17, 27, -8, 22, -9, 15);
  facet(ctx, MID, -6, 23, 8, 24, 15, 28, 16, 39, 11, 42, 13, 50, -13, 50, -11, 42, -16, 39, -15, 28);
  facet(ctx, LIGHT, -6, 24, 3, 26, -3, 33, -5, 48, -12, 49, -10, 36, -13, 39, -15, 30);
  facet(ctx, SHADE, 7, 26, 13, 29, 15, 38, 9, 41, 12, 50, 2, 50, 4, 38, 0, 37);
  facet(ctx, '#888086', -14, 30, -10, 32, -11, 39, -14, 40);
  facet(ctx, '#b7aba7', -14, 29, -9, 26, -7, 26, -11, 30);
  facet(ctx, MID, -6, 10, 1, 8, 6, 11, 7, 18, 4, 23, -4, 23, -7, 19, -8, 14);
  facet(ctx, LIGHT, -5, 11, 0, 9, 4, 12, 3, 16, -2, 15, -3, 21, -6, 18);
  if (face === 'hood') {
    facet(ctx, SHADE, -8, 12, -4, 9, 4, 9, 8, 14, 7, 21, 3, 24, -4, 23, -8, 18);
    facet(ctx, DARK, -4, 14, 2, 12, 6, 15, 5, 21, 2, 23, -4, 21);
    facet(ctx, LIGHT, -6, 12, -2, 9, 3, 10, -3, 14, -5, 20, -7, 17);
  } else {
    block(ctx, EDGE, -5, 12, 3, 1);
    block(ctx, SHADE, -4, 16, 2, 1);
    block(ctx, SHADE, 2, 16, 3, 1);
    block(ctx, LIGHT, -1, 16, 2, 4);
    block(ctx, SHADE, -1, 21, 4, 1);
  }
  if (attire === 'armor') {
    facet(ctx, '#a29994', -14, 27, -6, 24, -5, 29, -9, 32, -15, 32);
    facet(ctx, '#918888', 7, 24, 14, 26, 16, 31, 10, 33, 6, 29);
    facet(ctx, '#b7aca0', -5, 30, 0, 27, 6, 30, 4, 35, -1, 37, -5, 34);
    block(ctx, DARK, -8, 39, 16, 2);
    block(ctx, accent, -2, 39, 4, 2);
    block(ctx, SHADE, -1, 42, 3, 9);
    block(ctx, EDGE, -10, 28, 2, 1);
    block(ctx, LIGHT, 9, 28, 3, 1);
    block(ctx, MID, 1, 34, 3, 1);
  } else {
    facet(ctx, accent, -7, 23, -3, 24, 7, 36, 4, 39, -2, 32);
    block(ctx, EDGE, 3, 36, 2, 2);
    facet(ctx, '#605762', -3, 36, -1, 39, -3, 46, -2, 50, -6, 50);
    facet(ctx, '#978b91', 1, 42, 4, 40, 4, 44, 2, 49, 0, 49);
    facet(ctx, '#625764', 8, 41, 9, 45, 12, 49, 9, 49, 7, 45);
  }
  block(ctx, '#969095', -11, 48, 7, 1);
  block(ctx, '#4d4651', 7, 47, 2, 3);
  ctx.restore();
}

function crown(ctx: Surface, x: number, y: number, metal: string) {
  facet(ctx, '#493227', x - 10, y, x - 6, y + 4, x, y - 2, x + 5, y + 4, x + 10, y, x + 8, y + 10, x - 8, y + 10);
  facet(ctx, metal, x - 9, y + 2, x - 5, y + 6, x, y - 1, x + 5, y + 6, x + 9, y + 2, x + 7, y + 8, x - 7, y + 8);
  block(ctx, '#f2d89a', x - 7, y + 8, 14, 1);
  block(ctx, '#685476', x - 1, y + 4, 3, 3);
}

function throne(ctx: Surface, accent: string, abyss: boolean) {
  facet(ctx, DARK, 22, 7, 28, 4, 43, 4, 50, 10, 51, 35, 54, 35, 54, 51, 17, 51, 17, 35, 21, 34);
  facet(ctx, MID, 23, 9, 29, 6, 42, 6, 48, 10, 48, 32, 23, 32);
  facet(ctx, SHADE, 26, 12, 31, 9, 41, 9, 45, 12, 45, 35, 26, 35);
  facet(ctx, abyss ? '#37264b' : '#634553', 30, 13, 42, 13, 42, 34, 29, 34);
  block(ctx, LIGHT, 23, 12, 2, 18);
  block(ctx, DARK, 46, 14, 1, 15);
  block(ctx, accent, 34, 17, 4, 5);
  facet(ctx, LIGHT, 23, 33, 47, 33, 52, 37, 19, 37);
  block(ctx, MID, 19, 37, 33, 8);
  block(ctx, SHADE, 20, 45, 32, 5);
  block(ctx, accent, 26, 38, 18, 2);
  crown(ctx, abyss ? 62 : 54, 41, '#b4884c');
  if (!abyss) {
    facet(ctx, DARK, 7, 46, 12, 42, 21, 42, 28, 33, 31, 33, 21, 46, 12, 46, 10, 49);
    block(ctx, '#b18b67', 10, 44, 10, 2);
  }
}

function staff(ctx: Surface, x: number, accent: string) {
  block(ctx, DARK, x, 18, 4, 34);
  block(ctx, '#ae8464', x + 1, 18, 2, 33);
  facet(ctx, '#342d38', x - 6, 10, x + 2, 4, x + 10, 10, x + 8, 18, x + 2, 22, x - 4, 18);
  facet(ctx, accent, x - 3, 11, x + 2, 6, x + 7, 11, x + 5, 17, x + 2, 20, x - 2, 16);
  block(ctx, '#f7e6c6', x, 10, 3, 2);
  block(ctx, EDGE, x - 1, 20, 6, 2);
}

function banner(ctx: Surface, x: number, accent: string) {
  block(ctx, DARK, x - 2, 4, 4, 47);
  block(ctx, EDGE, x - 1, 7, 1, 44);
  block(ctx, SHADE, x - 13, 8, 26, 3);
  facet(ctx, '#303c46', x - 10, 11, x + 10, 11, x + 9, 36, x + 2, 32, x - 5, 37, x - 10, 35);
  facet(ctx, '#506a6a', x - 9, 12, x - 1, 12, x - 3, 33, x - 8, 35);
  facet(ctx, accent, x, 15, x + 6, 22, x, 29, x - 6, 22);
  facet(ctx, '#385358', x - 1, 18, x + 2, 22, x - 1, 25, x - 3, 22);
}

function arch(ctx: Surface, accent: string) {
  facet(ctx, DARK, 17, 50, 17, 16, 24, 8, 31, 4, 45, 4, 54, 10, 60, 16, 60, 50);
  facet(ctx, MID, 18, 49, 18, 17, 25, 9, 32, 6, 45, 6, 53, 12, 58, 18, 58, 49);
  facet(ctx, SHADE, 48, 10, 57, 17, 57, 50, 45, 50, 49, 28);
  facet(ctx, '#211a2d', 27, 49, 27, 22, 32, 16, 39, 13, 45, 16, 50, 22, 50, 49);
  block(ctx, LIGHT, 19, 23, 6, 24);
  for (let i = 0; i < 4; i++) block(ctx, SHADE, 18, 25 + i * 6, 7, 1);
  block(ctx, accent, 36, 8, 6, 4);
  block(ctx, accent, 29, 23, 2, 16);
  block(ctx, '#54426c', 34, 43, 11, 2);
}

function fracture(ctx: Surface, x: number, accent: string) {
  facet(ctx, '#272644', x + 3, 4, x + 14, 11, x + 5, 23, x + 15, 33, x + 8, 49, x - 6, 44, x, 30, x - 13, 19, x - 7, 10);
  facet(ctx, '#535780', x + 1, 6, x + 6, 13, x - 3, 22, x + 9, 29, x + 11, 35, x + 3, 46, x - 3, 44, x + 3, 32, x - 8, 23, x - 5, 15);
  facet(ctx, accent, x - 1, 9, x + 1, 13, x - 5, 22, x + 7, 30, x + 8, 34, x + 3, 41, x + 3, 32, x - 8, 24);
  block(ctx, EDGE, x + 7, 31, 2, 3);
  block(ctx, accent, x - 13, 31, 2, 3);
  block(ctx, accent, x + 14, 19, 3, 2);
}

function sword(ctx: Surface, x: number, accent: string) {
  facet(ctx, DARK, x - 5, 43, x + 7, 10, x + 13, 5, x + 15, 14, x + 2, 45);
  facet(ctx, LIGHT, x, 37, x + 9, 12, x + 13, 7, x + 12, 16, x + 3, 39);
  facet(ctx, EDGE, x + 2, 34, x + 10, 12, x + 12, 9, x + 11, 14);
  facet(ctx, accent, x - 6, 37, x + 8, 40, x + 7, 44, x - 7, 41);
  facet(ctx, SHADE, x - 3, 41, x + 2, 42, x, 51, x - 5, 50);
  block(ctx, accent, x - 6, 50, 6, 2);
}

function anvil(ctx: Surface) {
  facet(ctx, DARK, 12, 30, 58, 29, 67, 33, 60, 38, 47, 38, 45, 45, 52, 48, 51, 51, 25, 51, 24, 46, 31, 43, 26, 39, 16, 37);
  facet(ctx, LIGHT, 14, 32, 59, 31, 63, 34, 49, 36, 20, 36);
  facet(ctx, MID, 24, 36, 53, 36, 45, 42, 43, 47, 51, 49, 26, 49, 32, 44);
  block(ctx, '#c2b6ad', 23, 33, 24, 1);
  block(ctx, SHADE, 39, 39, 5, 8);
}

function coinPile(ctx: Surface) {
  for (const [x, y, w] of [[15, 48, 23], [32, 48, 22], [45, 48, 18], [23, 44, 21], [45, 43, 15], [25, 39, 16], [27, 35, 14]]) {
    block(ctx, '#603e2c', x, y, w, 3);
    block(ctx, '#b18649', x + 1, y, w - 2, 2);
    block(ctx, '#ecc67b', x + 2, y, w - 7, 1);
    block(ctx, '#8e643b', x + w - 6, y + 1, 2, 2);
  }
}

function book(ctx: Surface) {
  facet(ctx, DARK, 16, 27, 33, 27, 39, 31, 46, 27, 65, 27, 66, 45, 46, 47, 39, 51, 31, 47, 15, 47);
  facet(ctx, '#916e5c', 18, 29, 34, 30, 39, 34, 44, 30, 63, 29, 64, 44, 45, 45, 39, 49, 32, 45, 17, 44);
  facet(ctx, '#dbcaac', 19, 27, 34, 28, 38, 31, 38, 45, 32, 42, 18, 41);
  facet(ctx, '#e8d8ba', 40, 31, 46, 28, 62, 27, 63, 41, 46, 42, 40, 45);
  for (let i = 0; i < 3; i++) {
    block(ctx, '#8f7764', 22, 31 + i * 3, 13 - i % 2 * 3, 1);
    block(ctx, '#8f7764', 45, 32 + i * 3, 13 - i % 2 * 2, 1);
  }
  facet(ctx, '#b4958d', 58, 28, 62, 14, 70, 5, 70, 15, 66, 17, 66, 21);
  facet(ctx, EDGE, 60, 23, 64, 13, 69, 7, 67, 15);
}

export function drawMonumentSculpture(ctx: Surface, monument: Monument, accent: string) {
  switch (monument.art) {
    case 'throne': throne(ctx, accent, monument.category === 'abyss'); break;
    case 'staff':
      figure(ctx, 32, 'robe', monument.category === 'crown' ? 'stone' : 'hood', accent);
      if (monument.category === 'crown') crown(ctx, 32, 5, '#be9556');
      staff(ctx, 54, monument.category === 'crown' ? '#bcb1e2' : '#82cad9');
      break;
    case 'statue': figure(ctx, 38, 'robe', 'hood', accent); break;
    case 'crown':
      figure(ctx, 37, 'armor', 'hood', '#68616d');
      crown(ctx, 57, 41, '#b4884c');
      break;
    case 'banner':
      banner(ctx, 39, accent);
      figure(ctx, 19, 'armor', 'stone', '#668683');
      if (monument.id === 'mon-005') figure(ctx, 58, 'armor', 'stone', '#64849c');
      break;
    case 'fracture':
      fracture(ctx, 38, monument.id === 'mon-osker' ? '#9bcc99' : '#9daaf2');
      if (monument.id !== 'mon-osker') sword(ctx, 18, '#7b8db9');
      if (monument.id !== 'mon-frank') sword(ctx, 54, '#7da886');
      break;
    case 'arch': arch(ctx, accent); break;
    case 'flame':
    case 'star':
      fracture(ctx, 38, accent);
      figure(ctx, 38, 'robe', 'hood', monument.art === 'flame' ? '#76578f' : accent);
      break;
    case 'blades':
      figure(ctx, 32, 'armor', 'stone', accent);
      sword(ctx, 54, '#aa8bb1');
      break;
    case 'book': book(ctx); break;
    case 'anvil':
      if (monument.id === 'mon-orsolete') {
        facet(ctx, DARK, 9, 42, 14, 45, 18, 39, 24, 42, 25, 50, 13, 51, 8, 47);
        block(ctx, '#aca49c', 11, 45, 2, 3);
        block(ctx, '#b1a59d', 16, 43, 6, 4);
        block(ctx, '#302932', 17, 44, 2, 1);
        block(ctx, '#302932', 21, 44, 2, 1);
      } else {
        sword(ctx, 51, accent);
      }
      anvil(ctx);
      break;
    case 'coins':
      if (monument.id === 'mon-kyenz') {
        figure(ctx, 37, 'armor', 'stone', '#b6905b');
        coinPile(ctx);
      } else {
        figure(ctx, 36, 'robe', 'stone', '#857767');
        facet(ctx, '#604940', 51, 43, 56, 41, 63, 47, 61, 50, 48, 50);
        block(ctx, '#aa8d70', 52, 42, 5, 1);
      }
      break;
  }
}
