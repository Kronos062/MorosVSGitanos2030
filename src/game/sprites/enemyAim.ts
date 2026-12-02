import { isRangedAimLocked, plasmaFanAngles, type PlasmaFanPattern, type RangedAim } from '../rangedCombat';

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

export function drawPlasmaFanAim(ctx: CanvasRenderingContext2D, aim: RangedAim, size: number, range: number, pattern: PlasmaFanPattern) {
  const locked = isRangedAimLocked(aim);
  const angles = plasmaFanAngles(aim.angle, pattern);
  ctx.save();
  for (const [index, angle] of angles.entries()) {
    const edge = index === 0 || index === angles.length - 1;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const stride = edge ? 17 : 26;
    ctx.globalAlpha = locked ? .92 : edge ? .64 : .43;
    for (let distance = size + 8; distance <= range; distance += stride) {
      const x = Math.round(nx * distance);
      const y = Math.round(ny * distance);
      ctx.fillStyle = '#3f2225';
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillStyle = locked ? '#ffe4a8' : '#f49463';
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }
  ctx.restore();
}
