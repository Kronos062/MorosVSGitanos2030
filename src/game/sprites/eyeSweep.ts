import { eyeSweepAngle, type EyeSweep } from '../eyeSweep';

function drawRay(ctx: CanvasRenderingContext2D, sweep: EyeSweep, angle: number, stride: number, size: number) {
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  for (let distance = sweep.near; distance <= sweep.range; distance += stride) {
    ctx.fillRect(Math.round(sweep.x + nx * distance - size / 2), Math.round(sweep.y + ny * distance - size / 2), size, size);
  }
}

export function drawEyeSweep(ctx: CanvasRenderingContext2D, sweep: EyeSweep) {
  ctx.save();
  if (sweep.elapsed < sweep.pattern.windup) {
    const progress = sweep.elapsed / sweep.pattern.windup;
    for (let mark = 0; mark <= 16; mark++) {
      const angle = sweep.startAngle + sweep.turn * mark / 16;
      ctx.globalAlpha = .45 + progress * .45;
      ctx.fillStyle = mark < 4 ? '#ffdb91' : '#db925e';
      const size = mark === 0 || mark === 16 ? 7 : 4;
      const x = Math.round(sweep.x + Math.cos(angle) * sweep.range - size / 2);
      const y = Math.round(sweep.y + Math.sin(angle) * sweep.range - size / 2);
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = .55 + progress * .4;
    ctx.fillStyle = '#d69268';
    drawRay(ctx, sweep, sweep.startAngle + sweep.turn, 19, 4);
    ctx.fillStyle = '#ffe4a0';
    drawRay(ctx, sweep, sweep.startAngle, 14, 6);
  } else {
    const angle = eyeSweepAngle(sweep);
    ctx.globalAlpha = .73;
    ctx.fillStyle = '#e1623f';
    drawRay(ctx, sweep, angle, 4, sweep.pattern.halfWidth * 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffbd62';
    drawRay(ctx, sweep, angle, 3, 10);
    ctx.fillStyle = '#fff5cb';
    drawRay(ctx, sweep, angle, 3, 4);
  }
  ctx.restore();
}
