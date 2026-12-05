import type { Projectile } from '../types';

export function drawMythicShot(ctx: CanvasRenderingContext2D, shot: Projectile) {
  const width = Math.max(4, Math.round(shot.size));
  ctx.save();
  ctx.translate(Math.round(shot.x), Math.round(shot.y));
  ctx.rotate(Math.atan2(shot.vy, shot.vx));
  ctx.fillStyle = '#171d2d';
  if (shot.mythicPower === 'paralysis') {
    ctx.fillRect(-18, -4, 24, 8);
    ctx.fillStyle = shot.color;
    ctx.fillRect(-22, 1, 10, 3);
    ctx.fillRect(-14, -3, 10, 4);
    ctx.fillRect(-5, 0, 13, 4);
    ctx.fillStyle = '#e5fbff';
    ctx.fillRect(-13, -2, 8, 2);
    ctx.fillRect(0, 1, 8, 2);
  } else if (shot.mythicPower === 'pulse') {
    ctx.fillRect(-9, -width - 1, 18, width * 2 + 2);
    ctx.fillStyle = '#b2c5e0';
    ctx.fillRect(-7, -width, 12, width * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -width + 1, 10, width * 2 - 2);
    ctx.fillRect(-13, -2, 7, 4);
  } else if (shot.mythicPower === 'abyss') {
    const outer = width + 3;
    const middle = Math.max(2, Math.round(outer * .65));
    const core = Math.max(1, Math.round(outer * .3));
    ctx.fillStyle = '#21142f';
    ctx.fillRect(-15, -outer, 12, outer * 2);
    ctx.fillRect(-3, -middle, 12, middle * 2);
    ctx.fillRect(9, -core, 4, core * 2);
    ctx.fillStyle = '#7642b1';
    ctx.fillRect(-14, -outer + 1, 11, outer * 2 - 2);
    ctx.fillRect(-4, -middle + 1, 10, middle * 2 - 2);
    ctx.fillStyle = '#21142f';
    ctx.fillRect(-15, -middle, 7, middle * 2);
    ctx.fillRect(-8, -core, 7, core * 2);
    ctx.fillStyle = shot.color;
    ctx.fillRect(-12, -outer + 1, 8, 2);
    ctx.fillRect(-12, outer - 3, 8, 2);
    ctx.fillRect(3, -middle + 1, 5, middle * 2 - 2);
    ctx.fillStyle = '#ead6ff';
    ctx.fillRect(8, -core + 1, 4, Math.max(1, core * 2 - 2));
    ctx.fillRect(-4, -middle + 1, 3, 2);
    ctx.fillRect(-4, middle - 3, 3, 2);
  } else if (shot.mythicPower === 'orbit') {
    ctx.fillRect(-width, -width + 2, width * 2, width * 2 - 4);
    ctx.fillStyle = shot.color;
    ctx.fillRect(-width + 2, -width + 3, width * 2 - 4, width * 2 - 6);
    ctx.fillStyle = '#795137';
    ctx.fillRect(-2, -2, 4, 4);
  } else {
    ctx.fillRect(-width * 2, -width + 1, width * 3, width * 2 - 2);
    ctx.fillStyle = shot.color;
    ctx.fillRect(-width - 2, -width + 2, width * 2, width * 2 - 4);
    ctx.fillStyle = '#fff5db';
    ctx.fillRect(0, -1, width, 2);
  }
  ctx.restore();
}

export function drawMythicParalysis(ctx: CanvasRenderingContext2D, radius: number, time: number) {
  const frame = Math.floor(time * 16);
  for (const side of [-1, 1]) {
    const ox = side * Math.round(radius + 4);
    const y = -24 + frame % 4 * 3;
    ctx.fillStyle = '#4899ee';
    ctx.fillRect(ox, y, 4, 12);
    ctx.fillRect(ox + side * 4, y + 6, 4, 11);
    ctx.fillStyle = '#c9f8ff';
    ctx.fillRect(ox, y + 4, 2, 6);
    ctx.fillRect(ox + side * 4, y + 8, 2, 5);
  }
}
