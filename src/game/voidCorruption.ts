import { runRandom } from './random';
import type { RoomNode } from './types';

export function planVoidCorruption(
  rooms: readonly RoomNode[], cycle: number, map: number, totalMaps: number, portalChance: number,
) {
  const candidates = rooms.filter(room => room.kind === 'combat');
  runRandom.reseed('corruption', `rooms:${cycle}:${map}`);
  const roomsToCorrupt = Math.ceil(candidates.length / 3);
  const corrupted = Array.from({ length: roomsToCorrupt }, () =>
    candidates.splice(runRandom.int('corruption', candidates.length), 1)[0],
  );
  // There can be only one entrance per cycle. Its map is independent of exploration order.
  runRandom.reseed('corruption', `portal:${cycle}`);
  const hasPortal = runRandom.next('corruption') < portalChance;
  const portalMap = 1 + runRandom.int('corruption', totalMaps);
  const origin = hasPortal && map === portalMap ? corrupted[runRandom.int('corruption', corrupted.length)] : undefined;
  return { corrupted, origin };
}
