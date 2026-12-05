import { MONUMENTS } from '../content/monuments';
import type { RoomBounds, RoomNode } from './types';

export function placeMemoryMonuments(rooms: readonly RoomNode[], map: number, read: ReadonlySet<string>) {
  const entries = MONUMENTS.filter(monument => monument.map === map);
  const pending = entries.filter(monument => !read.has(monument.id));
  const ordered = [...pending, ...entries.filter(monument => read.has(monument.id))];
  const empty = rooms.filter(room => room.kind === 'portal' && room.label === 'Sala vacía');
  empty.slice(0, Math.ceil(empty.length / 2)).forEach((room, index) => {
    const monument = ordered[index];
    if (!monument) return;
    room.monumentId = monument.id;
    room.label = 'Sala de la Memoria';
  });
}

export function monumentPosition({ x, y, w, h }: RoomBounds) {
  return { x: x + w / 2, y: y + h / 2 - 92 };
}
