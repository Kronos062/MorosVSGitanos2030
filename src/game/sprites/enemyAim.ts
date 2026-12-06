import { isRangedAimLocked, type RangedAim } from '../rangedCombat';

export function drawEnemyAim(ctx: CanvasRenderingContext2D, aim: RangedAim, size: number, range: number, color: string) {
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
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * (locked ? .8 : .45);
  const stride = Math.max(22, Math.ceil(range / 13));
  for (let distance = size + 58; distance <= range; distance += stride) {
    ctx.fillRect(Math.round(nx * distance) - 1, Math.round(ny * distance) - 1, 3, 3);
  }
  ctx.globalAlpha = alpha;
}

export function drawSpreadAim(ctx: CanvasRenderingContext2D, aim: RangedAim, size: number, range: number, angles: number[], radial: boolean) {
  const locked = isRangedAimLocked(aim);
  ctx.save();
  for (const [index, angle] of angles.entries()) {
    const edge = !radial && (index === 0 || index === angles.length - 1);
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const stride = edge ? 17 : 26;
    ctx.globalAlpha = locked ? .92 : radial || edge ? .64 : .43;
    for (let distance = size + 8; distance <= range; distance += stride) {
      const x = Math.round(nx * distance);
      const y = Math.round(ny * distance);
      ctx.fillStyle = '#3f2225';
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillStyle = radial ? (locked ? '#fff1fd' : '#f18cdb') : (locked ? '#ffe4a8' : '#f49463');
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }
  ctx.restore();
}
