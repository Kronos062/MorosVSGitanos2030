import { EVADE_MOVE, EVADE_TELL, type EnemyEvade } from '../enemyEvade';

export function drawEnemyEvade(ctx: CanvasRenderingContext2D, evade: EnemyEvade, color: string) {
  if (evade.elapsed >= EVADE_TELL + EVADE_MOVE) return;
  const distance = Math.hypot(evade.dx, evade.dy);
  const nx = evade.dx / distance;
  const ny = evade.dy / distance;
  const warning = evade.elapsed < EVADE_TELL;
  ctx.save();
  for (let mark = 0; mark < 3; mark++) {
    const offset = warning ? 11 + mark * 7 : -(10 + mark * 8);
    const x = Math.round(nx * offset);
    const y = Math.round(ny * offset + 8);
    ctx.globalAlpha = warning ? 1 : .72 - mark * .18;
    ctx.fillStyle = '#24232f';
    ctx.fillRect(x - 3, y - 3, 6, 6);
    ctx.fillStyle = warning && mark === 2 ? '#f5e1bc' : color;
    ctx.fillRect(x - 2, y - 2, 4, 4);
  }
  ctx.restore();
}
