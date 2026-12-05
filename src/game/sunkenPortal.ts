import { runRandom } from './random';
import type { RoomNode } from './types';

export const SUNKEN_PORTAL_CHANCE = .02;

export function planSunkenPortal(rooms: readonly RoomNode[], cycle: number, map: number): RoomNode | undefined {
  if (cycle !== 1 || map < 5 || map > 9) return;
  runRandom.reseed('secret', 'sunken-portal');
  if (runRandom.next('secret') >= SUNKEN_PORTAL_CHANCE || map !== 5 + runRandom.int('secret', 5)) return;
  const chambers = rooms.filter(room => room.kind === 'combat' || room.kind === 'treasure');
  const sideRooms = chambers.filter(room => room.connections.length === 1);
  const candidates = sideRooms.length ? sideRooms : chambers;
  return candidates[runRandom.int('secret', candidates.length)];
}
