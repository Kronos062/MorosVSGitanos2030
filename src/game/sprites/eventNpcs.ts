import { paintKronos, paintLady, paintWifi } from './eventNpcEffects';
import { EVENT_NPC_COLORS, EVENT_NPC_PIXELS } from './eventNpcArt';
import { APPROVED_NPC_ART } from './approvedNpcArt';
import type { EventInstance } from '../types';

export const EVENT_NPCS = {
  merchant_bot: {
    name: 'Kronos',
    dialogue: 'Buenas, te veo más perdido que un Charmander en una fiesta de agua, échale un ojo a estos productos, a ver si te puede ayudar algo.',
    departure: 'fly',
  },
  altar_sangre: {
    name: 'Lady69Dark',
    dialogue: 'Vamos a hacer un pacto que será beneficioso para ambos, piensa con cabeza…',
    departure: 'sigil',
  },
  shrine_light: {
    name: 'Wifi',
    dialogue: 'Creo que tengo algo que puede ayudarte, toma lo que necesites.',
    departure: 'portal',
  },
} as const;

export const KRONOS_EVENT_PRESENTATION: Readonly<Record<string, Pick<EventInstance, 'description'> &
  Partial<Pick<EventInstance, 'name' | 'presentation'>> | undefined>> = {
  merchant_bot: {
    name: 'Provisiones del Abismo',
    description: 'Puedes reponer equipo o curarte antes de seguir.',
    presentation: 'kronos-stock',
  },
  altar_sangre: { description: 'Kronos. Si quieres mi ayuda, ya conoces el trato. Elige con cabeza…' },
  shrine_light: { description: '¿Kronos? Justo tengo algo que te puede servir. Toma lo que necesites.' },
};

const KRONOS_STOCK_ART = {
  rows: [
    '........................',
    '...IIIIIIIIIIIIIIIIII...',
    '..IBBBBBBBBBBBBBBBBBBI..',
    '.IBLLLLLLLLLLLLLLLLLLBI.',
    '.IBWWWWWWWWWWWWWWWWWWBI.',
    '.IBWWWHWWWWWWWWWWHWWWBI.',
    '.IBWWWHWWWWWWWWWWHWWWBI.',
    '.IBBBBBBBBBBBBBBBBBBBBI.',
    '.IILLLLLLIIHHIILLLLLLII.',
    '.IDDDDDDDIBLBIDDDDDDDDI.',
    '.IDWDDWDDIBBBIDDWDDWDDI.',
    '.IDDDWDDDDIIIDDDDDWDDDI.',
    '.IIBBBBBBBBBBBBBBBBBBII.',
    '..IIIIIIIIIIIIIIIIIIII..',
    '.....IIII......IIII.....',
  ],
  colors: { I: '#160f23', B: '#633c8e', L: '#aa75cd', W: '#493b58', H: '#d9afed', D: '#30253d' },
};

type EventNpc = (typeof EVENT_NPCS)[keyof typeof EVENT_NPCS];
const bitmaps = new Map<string, { canvas: HTMLCanvasElement; portrait?: string }>();

export function getEventNpc(id: string): EventNpc | undefined {
  return Object.prototype.hasOwnProperty.call(EVENT_NPCS, id) ? EVENT_NPCS[id as keyof typeof EVENT_NPCS] : undefined;
}

function getBitmap(id: string) {
  const cached = bitmaps.get(id);
  if (cached) return cached;
  const approved = id === 'kronos-stock' ? KRONOS_STOCK_ART : APPROVED_NPC_ART[id];
  const pixels = approved?.rows ?? EVENT_NPC_PIXELS[id];
  if (!pixels) return;
  const colors: Record<string, string> = approved?.colors ?? EVENT_NPC_COLORS;
  const canvas = document.createElement('canvas');
  canvas.width = pixels[0].length;
  canvas.height = pixels.length;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  for (let y = 0; y < pixels.length; y++) {
    for (let x = 0; x < pixels[y].length; x++) {
      const color = colors[pixels[y][x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const bitmap: { canvas: HTMLCanvasElement; portrait?: string } = { canvas };
  bitmaps.set(id, bitmap);
  return bitmap;
}

export function eventNpcPortrait(id: string) {
  if (id !== 'kronos-stock' && !getEventNpc(id)) return;
  const bitmap = getBitmap(id);
  if (bitmap) return bitmap.portrait ??= bitmap.canvas.toDataURL();
}

export function drawSeatedKronos(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const bitmap = getBitmap('merchant_bot');
  if (!bitmap) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const sourceHeight = Math.round(bitmap.canvas.height * .68);
  const width = Math.round(25 * bitmap.canvas.width / sourceHeight);
  ctx.drawImage(bitmap.canvas, 0, 0, bitmap.canvas.width, sourceHeight, x + Math.round((25 - width) / 2), y, width, 25);
  ctx.restore();
}

export function drawEventNpcFigure(ctx: CanvasRenderingContext2D, id: string, x: number, feet: number, height: number) {
  const bitmap = getBitmap(id);
  if (!bitmap) return;
  const width = Math.round(height * bitmap.canvas.width / bitmap.canvas.height);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap.canvas, Math.round(x - width / 2), Math.round(feet - height), width, height);
  ctx.restore();
}

export const EVENT_NPC_DEPARTURE_DURATION = 1.65;
const EFFECT_WIDTH = 208;
const EFFECT_HEIGHT = 164;
const EFFECT_ORIGIN_Y = 119;
let effectContext: CanvasRenderingContext2D | null = null;

function getEffectContext() {
  if (effectContext) return effectContext;
  const canvas = document.createElement('canvas');
  canvas.width = EFFECT_WIDTH;
  canvas.height = EFFECT_HEIGHT;
  effectContext = canvas.getContext('2d');
  return effectContext;
}

export function drawEventNpc(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, time: number, goneAt?: number) {
  const npc = getEventNpc(id);
  if (!npc) return false;
  const elapsed = goneAt === undefined ? 0 : Math.max(0, time - goneAt);
  if (elapsed >= EVENT_NPC_DEPARTURE_DURATION) return true;

  const bitmap = getBitmap(id);
  const effect = getEffectContext();
  if (!bitmap || !effect) return false;
  const progress = elapsed / EVENT_NPC_DEPARTURE_DURATION;

  // Dibuja personajes y efectos en la misma cuadrícula de píxeles.
  effect.clearRect(0, 0, EFFECT_WIDTH, EFFECT_HEIGHT);
  effect.save();
  effect.translate(EFFECT_WIDTH / 2, EFFECT_ORIGIN_Y);
  effect.imageSmoothingEnabled = false;
  const drawNpc = (offset: number, feet: number, width = 32, height = 36, alpha = 1, riding = false) => {
    if (alpha <= 0) return;
    effect.globalAlpha = alpha;
    if (APPROVED_NPC_ART[id]) {
      const sourceHeight = riding ? Math.round(bitmap.canvas.height * .76) : bitmap.canvas.height;
      const drawHeight = riding ? Math.round(height * .76) : height;
      const drawWidth = Math.round(drawHeight * bitmap.canvas.width / sourceHeight);
      effect.drawImage(bitmap.canvas, 0, 0, bitmap.canvas.width, sourceHeight,
        offset - Math.floor(drawWidth / 2), feet - drawHeight, drawWidth, drawHeight);
    } else {
      effect.drawImage(bitmap.canvas, offset - Math.floor(width / 2), feet - height, width, height);
    }
    effect.globalAlpha = 1;
  };

  switch (npc.departure) {
    case 'fly':
      paintKronos(effect, drawNpc, time, progress);
      break;
    case 'sigil':
      paintLady(effect, drawNpc, time, progress);
      break;
    case 'portal':
      paintWifi(effect, drawNpc, time, progress);
      break;
  }
  effect.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(effect.canvas, Math.round(x) - EFFECT_WIDTH, Math.round(y) - EFFECT_ORIGIN_Y * 2,
    EFFECT_WIDTH * 2, EFFECT_HEIGHT * 2);
  ctx.restore();
  return true;
}
