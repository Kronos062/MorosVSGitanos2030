import type { Vec2 } from './types';

export interface EyeSweepPattern {
  arc: number;
  windup: number;
  duration: number;
  recovery: number;
  halfWidth: number;
}

export interface EyeSweep extends Vec2 {
  pattern: EyeSweepPattern;
  startAngle: number;
  turn: number;
  near: number;
  range: number;
  elapsed: number;
  hitPlayer: boolean;
}

export function beginEyeSweep(origin: Vec2, target: Vec2, pattern: EyeSweepPattern, near: number, range: number, reverse: boolean): EyeSweep {
  const turn = reverse ? -pattern.arc : pattern.arc;
  const heading = Math.atan2(target.y - origin.y, target.x - origin.x);
  return { x: origin.x, y: origin.y, pattern, startAngle: heading - turn / 2, turn, near, range, elapsed: 0, hitPlayer: false };
}

export function eyeSweepAngle(sweep: EyeSweep, elapsed = sweep.elapsed) {
  const progress = Math.max(0, Math.min(1, (elapsed - sweep.pattern.windup) / sweep.pattern.duration));
  return sweep.startAngle + sweep.turn * progress;
}

export function eyeSweepHits(sweep: EyeSweep, target: Vec2, previous: number, now: number, targetRadius: number) {
  if (now < sweep.pattern.windup || previous >= sweep.pattern.windup + sweep.pattern.duration) return false;
  const first = eyeSweepAngle(sweep, previous);
  const last = eyeSweepAngle(sweep, now);
  const mid = (first + last) / 2;
  const half = Math.abs(last - first) / 2;
  const dx = target.x - sweep.x;
  const dy = target.y - sweep.y;
  const relative = Math.atan2(dy, dx) - mid;
  const offset = Math.atan2(Math.sin(relative), Math.cos(relative));
  const angle = mid + Math.max(-half, Math.min(half, offset));
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const projection = Math.max(sweep.near, Math.min(sweep.range, dx * nx + dy * ny));
  return Math.hypot(dx - nx * projection, dy - ny * projection) <= sweep.pattern.halfWidth + targetRadius;
}
