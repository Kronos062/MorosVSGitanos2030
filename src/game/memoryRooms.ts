import { MONUMENTS } from '../content/monuments';
import type { RoomBounds, RoomNode, Vec2 } from './types';

const PEDESTAL_HALF_WIDTH = 68;
const PEDESTAL_DEPTH = 34;

export function placeMemoryMonuments(
  rooms: readonly RoomNode[], map: number, read: ReadonlySet<string>, reachable: ReadonlySet<number>,
) {
  const entries = MONUMENTS.filter(monument => monument.map === map);
  const pending = entries.filter(monument => !read.has(monument.id));
  const ordered = [...pending, ...entries.filter(monument => read.has(monument.id))];
  const empty = rooms.filter(room => room.kind === 'portal' && room.label === 'Sala vacía' && reachable.has(room.id));
  if (!empty.length && pending.length) {
    const entrance = rooms.find(room => room.kind === 'start');
    if (entrance) entrance.monumentId = pending[0].id;
    return;
  }
  empty.slice(0, Math.ceil(empty.length / 2)).forEach((room, index) => {
    const monument = ordered[index];
    if (!monument) return;
    room.monumentId = monument.id;
    room.label = 'Sala de la Memoria';
  });
}

export function monumentPosition({ x, y, w, h }: RoomBounds, inEntrance = false) {
  return inEntrance ? { x: x + w * .24, y: y + h * .26 } : { x: x + w / 2, y: y + h / 2 - 92 };
}

export function monumentFootprint({ x, y }: Vec2): RoomBounds {
  return { x: x - PEDESTAL_HALF_WIDTH, y, w: PEDESTAL_HALF_WIDTH * 2, h: PEDESTAL_DEPTH };
}

export function distanceToMonument(point: Vec2, pedestal: RoomBounds) {
  return Math.hypot(
    Math.max(pedestal.x - point.x, point.x - pedestal.x - pedestal.w, 0),
    Math.max(pedestal.y - point.y, point.y - pedestal.y - pedestal.h, 0),
  );
}

function axisSweep(start: number, delta: number, min: number, max: number) {
  if (delta === 0) return start > min && start < max ? [-Infinity, Infinity] : undefined;
  const first = (min - start) / delta;
  const last = (max - start) / delta;
  return [Math.min(first, last), Math.max(first, last)];
}

export function movePastMonument(start: Vec2, end: Vec2, pedestal: RoomBounds, radius: number): Vec2 {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const x = axisSweep(start.x, dx, pedestal.x - radius, pedestal.x + pedestal.w + radius);
  const y = axisSweep(start.y, dy, pedestal.y - radius, pedestal.y + pedestal.h + radius);
  if (!x || !y) return end;
  const contact = Math.max(x[0], y[0]);
  // Time of first contact across the entire movement, including a fast dash.
  if (contact < 0 || contact > 1 || contact >= Math.min(x[1], y[1])) return end;
  return x[0] >= y[0]
    ? { x: start.x + dx * contact - Math.sign(dx) * .01, y: end.y }
    : { x: end.x, y: start.y + dy * contact - Math.sign(dy) * .01 };
}
