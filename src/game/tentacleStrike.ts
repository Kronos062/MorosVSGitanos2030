import type { RoomBounds, Vec2 } from './types';

export interface TentaclePattern {
  count: number;
  radius: number;
  windup: number;
  interval: number;
  recovery: number;
}

export interface TentacleSpot extends Vec2 {
  strikesAt: number;
}

export interface TentacleStrike {
  pattern: TentaclePattern;
  spots: TentacleSpot[];
  elapsed: number;
  nextImpact: number;
  hitPlayer: boolean;
}

export const TENTACLE_LINGER = .38;

const DIRECTIONS = [0, -.5, .5, -.25, .25, -.75, .75, 1, -.125, .125, -.375, .375, -.625, .625, -.875, .875];
const DISTANCES = [2.35, 3.9, 5.2, 6.65];

export function beginTentacleStrike(target: Vec2, bounds: RoomBounds, pattern: TentaclePattern): TentacleStrike {
  const { count, radius, windup, interval } = pattern;
  const spots: TentacleSpot[] = [{ x: target.x, y: target.y, strikesAt: windup }];
  const heading = Math.atan2(bounds.y + bounds.h / 2 - target.y, bounds.x + bounds.w / 2 - target.x);
  const margin = radius * .55;
  const minimumGap = radius * 2;

  for (const distance of DISTANCES) {
    for (const direction of DIRECTIONS) {
      if (spots.length >= count) break;
      const angle = heading + direction * Math.PI;
      const x = Math.round(target.x + Math.cos(angle) * radius * distance);
      const y = Math.round(target.y + Math.sin(angle) * radius * distance);
      if (x < bounds.x + margin || x > bounds.x + bounds.w - margin ||
          y < bounds.y + margin || y > bounds.y + bounds.h - margin ||
          spots.some(spot => Math.hypot(x - spot.x, y - spot.y) < minimumGap)) continue;
      spots.push({ x, y, strikesAt: windup + spots.length * interval });
    }
    if (spots.length >= count) break;
  }

  return { pattern, spots, elapsed: 0, nextImpact: 0, hitPlayer: false };
}
