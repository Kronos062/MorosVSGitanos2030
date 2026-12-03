import type { Projectile, RoomBounds, Vec2 } from './types';

export interface EvadePattern {
  distance: number;
  cooldown: number;
}

export interface EnemyEvade {
  dx: number;
  dy: number;
  elapsed: number;
}

export const EVADE_TELL = .10;
export const EVADE_MOVE = .22;
export const EVADE_TOTAL = EVADE_TELL + EVADE_MOVE + .12;

type Threat = Pick<Projectile, 'owner' | 'x' | 'y' | 'vx' | 'vy' | 'life' | 'size' | 'pierced'>;

export function planEnemyEvade(
  enemy: Vec2 & { id: number; size: number },
  player: Vec2,
  projectiles: readonly Threat[],
  bounds: RoomBounds,
  pattern: EvadePattern,
): EnemyEvade | undefined {
  let threat: Threat | undefined;
  let soonest = .34;
  for (const shot of projectiles) {
    if (shot.owner !== 'player' || shot.life < EVADE_TELL || shot.pierced.has(enemy.id)) continue;
    const dx = enemy.x - shot.x;
    const dy = enemy.y - shot.y;
    const speedSquared = shot.vx ** 2 + shot.vy ** 2;
    if (speedSquared === 0) continue;
    const time = (dx * shot.vx + dy * shot.vy) / speedSquared;
    if (time < EVADE_TELL + .04 || time > soonest || time > shot.life) continue;
    if (Math.hypot(dx - shot.vx * time, dy - shot.vy * time) > enemy.size + shot.size + 2) continue;
    threat = shot;
    soonest = time;
  }
  if (!threat) return;

  const magnitude = Math.hypot(threat.vx, threat.vy);
  const nx = -threat.vy / magnitude;
  const ny = threat.vx / magnitude;
  const offset = (enemy.x - threat.x) * nx + (enemy.y - threat.y) * ny;
  const preferred = Math.abs(offset) > 2 ? Math.sign(offset) : enemy.id % 2 === 0 ? 1 : -1;

  for (const side of [preferred, -preferred]) {
    const dx = nx * pattern.distance * side;
    const dy = ny * pattern.distance * side;
    const x = enemy.x + dx;
    const y = enemy.y + dy;
    if (x < bounds.x + enemy.size || x > bounds.x + bounds.w - enemy.size ||
        y < bounds.y + enemy.size || y > bounds.y + bounds.h - enemy.size ||
        Math.hypot(x - player.x, y - player.y) < enemy.size + 18) continue;
    return { dx, dy, elapsed: 0 };
  }
}

export function advanceEnemyEvade(evade: EnemyEvade, dt: number): Vec2 {
  const previous = evade.elapsed;
  evade.elapsed += dt;
  const eased = (age: number) => 1 - (1 - Math.max(0, Math.min(1, (age - EVADE_TELL) / EVADE_MOVE))) ** 2;
  const fraction = eased(evade.elapsed) - eased(previous);
  return { x: evade.dx * fraction, y: evade.dy * fraction };
}
