import type { RoomBounds } from '../types';

const BELL_PIXELS = [
  '........kkkk........',
  '.......koooqk.......',
  '.......ko..qk.......',
  '.....kkkollqkkk.....',
  '....kollbllbbqqk....',
  '...kollbooooqqsqk...',
  '..kollbooosssqsqsk..',
  '..kollbosszzszsqsk..',
  '..kolbbosszzszsqsk..',
  '.kollbbosszzszsqqsk.',
  '.kollbbosszzszsqqsk.',
  '.kolbbbosszzszsqqsk.',
  'koolbbbbssssssqqqssk',
  'kolllllbbbbqqqqsssck',
  'kcccccqccccssszcccck',
  '.kkkkkkkkkkkkkkkkkk.',
  '......ksszzqk.......',
  '.......kcsqk........',
  '........kkk.........',
];
const BELL_COLORS: Record<string, string> = {
  k: '#15222a', o: '#385553', l: '#78a99b', b: '#4d786b', q: '#2b4649',
  s: '#427a75', z: '#57b7a9', c: '#b7dec0',
};

export function drawSunkenWarden(ctx: CanvasRenderingContext2D, time: number, phase: number, flash: boolean): boolean {
  const y = Math.round(Math.sin(time * (phase > 1 ? 6 : 3)) * 2);
  ctx.fillStyle = '#172d33';
  ctx.fillRect(-21, 20, 42, 4);
  ctx.fillRect(-27, 24, 54, 4);
  BELL_PIXELS.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      const pixel = row[j];
      if (pixel === '.') continue;
      ctx.fillStyle = flash && pixel !== 'k' ? '#e5fff4' : phase > 1 && pixel === 'z' ? '#92f0c9' : BELL_COLORS[pixel];
      ctx.fillRect(j * 3 - 30, i * 3 - 34 + y, 3, 3);
    }
  });
  return true;
}

export function drawSunkenPortal(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.fillStyle = '#1a3538';
  ctx.fillRect(x - 30, y - 23, 60, 46);
  ctx.fillStyle = '#507a75';
  ctx.fillRect(x - 21, y - 30, 42, 7);
  ctx.fillRect(x - 29, y - 22, 8, 41);
  ctx.fillRect(x + 21, y - 22, 8, 41);
  ctx.fillStyle = '#15292e';
  ctx.fillRect(x - 20, y - 22, 40, 42);
  for (let row = 0; row < 7; row++) {
    const inset = (Math.floor(time * 10) + row * 11) % 12;
    ctx.fillStyle = ['#367a75', '#62baa5', '#99d8b8'][row % 3];
    ctx.fillRect(x - 18 + inset, y - 18 + row * 5, 24 - inset, 3);
  }
  ctx.fillStyle = '#74968a';
  ctx.fillRect(x - 32, y + 20, 64, 5);
}

export function drawSunkenVault(ctx: CanvasRenderingContext2D, { x, y, w, h }: RoomBounds, time: number) {
  ctx.fillStyle = '#14252d';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3a595a';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#264043';
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  for (let row = 24; row < h - 23; row += 32) {
    ctx.fillStyle = '#365153';
    ctx.fillRect(x + 16, y + row, w - 32, 2);
    for (let col = row % 3 === 0 ? 37 : 56; col < w - 19; col += 55) {
      ctx.fillRect(x + col, y + row, 2, 29);
    }
  }
  for (const edge of [x + 18, x + w - 72]) {
    ctx.fillStyle = '#183137';
    ctx.fillRect(edge, y + 19, 54, h - 38);
    ctx.fillStyle = '#537775';
    ctx.fillRect(edge, y + 19, 5, h - 38);
    ctx.fillRect(edge + 49, y + 19, 5, h - 38);
    for (let row = 29; row < h - 27; row += 17) {
      const drift = (Math.floor(time * 8) + row * 7) % 22;
      ctx.fillStyle = row % 2 ? '#447d77' : '#2c605f';
      ctx.fillRect(edge + 9 + drift, y + row, 18, 2);
    }
  }
  const midX = x + w / 2;
  for (const step of [0, 1, 2]) {
    const width = 90 + step * 22;
    ctx.fillStyle = step % 2 ? '#375758' : '#526c63';
    ctx.fillRect(midX - width / 2, y + 27 + step * 9, width, 9);
  }
}
