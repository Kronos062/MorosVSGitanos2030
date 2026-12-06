import type { EnemyEntity, RoomBounds, Vec2 } from './types';

export interface RangedAim {
  angle: number;
  remaining: number;
  duration: number;
}

export interface PlasmaFanPattern {
  pellets: number;
  spread: number;
  windup: number;
  recovery: number;
}

export interface NeonBeatPattern {
  rays: number;
  windup: number;
  recovery: number;
}

export function neonBeatAngles(pattern: NeonBeatPattern, offbeat: boolean) {
  const step = Math.PI * 2 / pattern.rays;
  const offset = offbeat ? step / 2 : 0;
  return Array.from({ length: pattern.rays }, (_, index) => offset + index * step);
}

export function plasmaFanAngles(angle: number, pattern: PlasmaFanPattern) {
  const center = (pattern.pellets - 1) / 2;
  const step = pattern.spread / Math.max(1, pattern.pellets - 1);
  return Array.from({ length: pattern.pellets }, (_, i) => angle + (i - center) * step);
}

export function bossVolleyAngles(enemy: Pick<EnemyEntity, 'neonBeat' | 'neonOffbeat' | 'plasmaFan'>, angle: number) {
  if (enemy.neonBeat) return neonBeatAngles(enemy.neonBeat, enemy.neonOffbeat === true);
  if (enemy.plasmaFan) return plasmaFanAngles(angle, enemy.plasmaFan);
  return [angle];
}

export function beginRangedAim(angle: number, attackCooldown: number, aimSeconds = .3): RangedAim {
  const duration = Math.max(.16, Math.min(aimSeconds, attackCooldown * .72));
  return { angle, remaining: duration, duration };
}

export function advanceRangedAim(aim: RangedAim, dt: number, targetAngle: number) {
  aim.remaining = Math.max(0, aim.remaining - dt);
  if (!isRangedAimLocked(aim)) aim.angle = targetAngle;
  return aim.remaining === 0;
}

export function isRangedAimLocked(aim: RangedAim) {
  return aim.remaining <= aim.duration * .42;
}

function isWithinRoom(point: Vec2, radius: number, bounds: RoomBounds) {
  return point.x >= bounds.x + radius && point.x <= bounds.x + bounds.w - radius &&
    point.y >= bounds.y + radius && point.y <= bounds.y + bounds.h - radius;
}

export function rangedStep(
  enemy: Vec2 & { id: number; attackRange: number; size: number },
  direction: Vec2,
  distance: number,
  step: number,
  bounds?: RoomBounds,
): Vec2 {
  const advance = (x: number, y: number, speed: number) => ({
    x: enemy.x + x * step * speed,
    y: enemy.y + y * step * speed,
  });
  if (distance > enemy.attackRange) {
    const approach = Math.min(step, distance - enemy.attackRange + 1);
    return {
      x: enemy.x + direction.x * approach,
      y: enemy.y + direction.y * approach,
    };
  }
  if (distance < enemy.attackRange * .55) {
    const retreat = advance(-direction.x, -direction.y, 1);
    if (!bounds || isWithinRoom(retreat, enemy.size, bounds)) return retreat;
  }
  const side = enemy.id % 2 === 0 ? 1 : -1;
  const strafe = advance(-direction.y * side, direction.x * side, .58);
  return !bounds || isWithinRoom(strafe, enemy.size, bounds)
    ? strafe : advance(direction.y * side, -direction.x * side, .58);
}
