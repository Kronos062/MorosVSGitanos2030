import type { Monument } from '../../content/monuments';
import { drawEventNpcFigure } from './eventNpcs';
import { drawMonumentSculpture } from './monumentSculptures';

const ACCENTS: Record<Monument['category'], string> = {
  crown: '#e5c183', crityal: '#8ec9c5', warriors: '#d8ad87', abyss: '#bd91ee',
  divinities: '#f0d7b6', history: '#c4b8a7', author: '#e4ca9f',
};

const WIDTH = 76;
const HEIGHT = 72;
const FOOT = 52;
const WORLD_SCALE = 2;
const bitmaps = new Map<string, { canvas: HTMLCanvasElement; portrait?: string }>();

function monumentBitmap(monument: Monument) {
  const cached = bitmaps.get(monument.id);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = ACCENTS[monument.category];

  ctx.fillStyle = '#211c26';
  ctx.fillRect(4, FOOT + 10, 68, 7);
  ctx.fillStyle = '#413945';
  ctx.fillRect(7, FOOT + 7, 62, 7);
  ctx.fillStyle = '#6e6270';
  ctx.fillRect(12, FOOT, 52, 10);
  ctx.fillStyle = '#4d4452';
  ctx.fillRect(53, FOOT + 2, 11, 7);
  ctx.fillStyle = '#9b8b8b';
  ctx.fillRect(13, FOOT, 50, 2);
  ctx.fillRect(8, FOOT + 8, 53, 1);
  ctx.fillStyle = '#392e38';
  ctx.fillRect(26, FOOT + 3, 24, 5);
  ctx.fillStyle = accent;
  ctx.fillRect(30, FOOT + 4, 17, 1);
  ctx.fillStyle = '#39333d';
  ctx.fillRect(19, FOOT + 5, 2, 3);
  ctx.fillRect(22, FOOT + 7, 4, 1);
  ctx.fillRect(57, FOOT + 12, 4, 1);

  if (monument.art === 'lady') {
    drawEventNpcFigure(ctx, 'altar_sangre', WIDTH / 2, FOOT, 51);
  } else {
    drawMonumentSculpture(ctx, monument, accent);
  }
  const bitmap: { canvas: HTMLCanvasElement; portrait?: string } = { canvas };
  bitmaps.set(monument.id, bitmap);
  return bitmap;
}

export function drawMonument(ctx: CanvasRenderingContext2D, monument: Monument, x: number, y: number) {
  const bitmap = monumentBitmap(monument);
  if (!bitmap) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap.canvas, Math.round(x - WIDTH * WORLD_SCALE / 2), Math.round(y - FOOT * WORLD_SCALE),
    WIDTH * WORLD_SCALE, HEIGHT * WORLD_SCALE);
  ctx.restore();
}

export function monumentPortrait(monument: Monument) {
  const bitmap = monumentBitmap(monument);
  if (bitmap) return bitmap.portrait ??= bitmap.canvas.toDataURL();
}
