import type { RoomBounds } from './types';

export const GARDEN_MIN_CLEAN_MAPS = 2;
const SEALS = ['luna', 'triángulo', 'cuadrado', 'círculo', 'rombo'] as const;
export type GardenSeal = (typeof SEALS)[number];

export const GARDEN_CLUES = [
  { title: 'Placa del estanque', text: 'Entre el Círculo y la Luna hay un solo sello. La Luna va después del Círculo.' },
  { title: 'Placa del muro', text: 'La Luna se enciende justo después del Rombo.' },
  { title: 'Placa de la vitrina', text: 'El Cuadrado es el último sello que se enciende.' },
  { title: 'Placa de las raíces', text: 'El Triángulo se enciende antes que el Círculo.' },
] as const;

export const GARDEN_GUIDE = {
  title: '???',
  text: 'Las cuatro placas se refieren a la misma secuencia. El atril comprueba los cinco sellos de golpe, así que apuntar a ciegas sirve de poco. Si cambias de idea, toca de nuevo el sello que quieras quitar.',
};

export function updateCleanMapStreak(streak: number, damageAtStart: number, damageAtExit: number) {
  return damageAtExit === damageAtStart ? streak + 1 : 0;
}

export function toggleGardenSeal(sequence: readonly GardenSeal[], seal: GardenSeal) {
  return sequence.includes(seal) ? sequence.filter(entry => entry !== seal) : [...sequence, seal];
}

export function isGardenSequenceCorrect(sequence: readonly GardenSeal[]) {
  if (sequence.length !== SEALS.length || new Set(sequence).size !== SEALS.length) return false;
  const circle = sequence.indexOf('círculo');
  const moon = sequence.indexOf('luna');
  return moon === circle + 2 && sequence.indexOf('rombo') + 1 === moon &&
    sequence.at(-1) === 'cuadrado' && sequence.indexOf('triángulo') < circle;
}

export function gardenPedestals({ x, y, w, h }: RoomBounds) {
  return SEALS.map((seal, index) => ({ seal, x: x + w / 2 + (index - 2) * 88, y: y + h / 2 + 19 }));
}

export function gardenCluePositions({ x, y, w, h }: RoomBounds) {
  return GARDEN_CLUES.map((clue, index) => ({
    ...clue, index, x: x + w / 2 + (index % 2 ? 224 : -224), y: y + h / 2 + (index < 2 ? -113 : 107),
  }));
}

export function gardenConsolePosition({ x, y, w, h }: RoomBounds) {
  return { x: x + w / 2, y: y + h / 2 - 68 };
}

export function gardenGuidePosition({ x, y, w, h }: RoomBounds) {
  return { x: x + w / 2 + 111, y: y + h / 2 - 132 };
}

export function gardenDiplomaPosition({ x, y, w, h }: RoomBounds) {
  return { x: x + w / 2, y: y + h / 2 - 169 };
}
