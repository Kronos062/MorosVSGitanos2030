import type { RoomBounds } from './types';

export const GARDEN_MIN_CLEAN_MAPS = 2;
export const GARDEN_ORDER = ['rombo', 'triángulo', 'cuadrado'] as const;
export type GardenSeal = (typeof GARDEN_ORDER)[number];

export function updateCleanMapStreak(streak: number, damageAtStart: number, damageAtExit: number) {
  return damageAtExit === damageAtStart ? streak + 1 : 0;
}

export function advanceGardenSeal(progress: number, seal: GardenSeal) {
  if (progress >= GARDEN_ORDER.length) return progress;
  return seal === GARDEN_ORDER[progress] ? progress + 1 : 0;
}

export function gardenPedestals({ x, y, w, h }: RoomBounds) {
  const seals: readonly GardenSeal[] = ['cuadrado', 'rombo', 'triángulo'];
  return seals.map((seal, index) => ({ seal, x: x + w / 2 + (index - 1) * 112, y: y + h / 2 - 24 }));
}

export function gardenDiplomaPosition({ x, y, w, h }: RoomBounds) {
  return { x: x + w / 2, y: y + h / 2 - 169 };
}
