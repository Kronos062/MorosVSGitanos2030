import { GROUND_SLAM_IMPACT_SECONDS, type GroundSlam, type GroundSlamImpact } from '../groundSlam';

export function drawPixelRing(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, size: number) {
  const marks = Math.max(12, Math.round(radius * Math.PI / 6));
  for (let i = 0; i < marks; i++) {
    const angle = i * Math.PI * 2 / marks;
    const px = Math.round(x + Math.cos(angle) * radius - size / 2);
    const py = Math.round(y + Math.sin(angle) * radius - size / 2);
    ctx.fillRect(px, py, size, size);
  }
}

export function drawGroundSlamWarning(ctx: CanvasRenderingContext2D, slam: GroundSlam) {
  const { x, y, pattern } = slam;
  const { radius, windup } = pattern;
  const progress = 1 - slam.remaining / windup;
  ctx.save();
  ctx.globalAlpha = .14 + progress * .09;
  ctx.fillStyle = '#db7745';
  for (let offset = -radius; offset < radius; offset += 6) {
    const halfWidth = Math.floor(Math.sqrt(radius ** 2 - offset ** 2));
    ctx.fillRect(Math.round(x) - halfWidth, Math.round(y + offset), halfWidth * 2, 6);
  }
  ctx.globalAlpha = .9;
  ctx.fillStyle = '#40302b';
  drawPixelRing(ctx, x, y, radius, 8);
  ctx.fillStyle = '#f4aa68';
  drawPixelRing(ctx, x, y, radius, 4);
  ctx.globalAlpha = .35 + progress * .6;
  ctx.fillStyle = '#fff0bd';
  drawPixelRing(ctx, x, y, radius * (.26 + progress * .72), 3);
  ctx.restore();
}

export function drawGroundSlamImpact(ctx: CanvasRenderingContext2D, impact: GroundSlamImpact, now: number) {
  const { x, y, radius, startedAt } = impact;
  const progress = (now - startedAt) / GROUND_SLAM_IMPACT_SECONDS;
  if (progress < 0 || progress >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  ctx.fillStyle = '#ffe4aa';
  drawPixelRing(ctx, x, y, radius * (.42 + progress * .58), 6);
  ctx.fillStyle = '#af613f';
  drawPixelRing(ctx, x, y, radius * (.25 + progress * .63), 4);
  ctx.restore();
}
