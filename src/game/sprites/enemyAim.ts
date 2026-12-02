import { isRangedAimLocked, type RangedAim } from '../rangedCombat';

export function drawEnemyAim(ctx: CanvasRenderingContext2D, aim: RangedAim, size: number, color: string) {
  const nx = Math.cos(aim.angle);
  const ny = Math.sin(aim.angle);
  const locked = isRangedAimLocked(aim);
  for (let index = 0; index < (locked ? 5 : 3); index++) {
    const distance = Math.round(size + 8 + index * 10);
    const x = Math.round(nx * distance);
    const y = Math.round(ny * distance);
    ctx.fillStyle = '#281f25';
    ctx.fillRect(x - 3, y - 3, 6, 6);
    ctx.fillStyle = locked ? '#ffe4a8' : color;
    ctx.fillRect(x - 2, y - 2, 4, 4);
  }
}
