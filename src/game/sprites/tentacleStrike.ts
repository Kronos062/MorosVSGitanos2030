import { TENTACLE_LINGER, type TentacleStrike } from '../tentacleStrike';
import { drawPixelRing } from './groundSlam';

export function drawTentacleStrike(ctx: CanvasRenderingContext2D, strike: TentacleStrike) {
  const { elapsed, pattern } = strike;
  for (const [index, spot] of strike.spots.entries()) {
    const age = elapsed - spot.strikesAt;
    if (age >= TENTACLE_LINGER) continue;
    const { x, y } = spot;
    ctx.save();
    if (age < 0) {
      const progress = 1 - Math.min(1, -age / pattern.windup);
      ctx.globalAlpha = .45 + progress * .45;
      ctx.fillStyle = '#172d3a';
      drawPixelRing(ctx, x, y, pattern.radius, 8);
      ctx.fillStyle = '#65dfd7';
      drawPixelRing(ctx, x, y, pattern.radius, 4);
      ctx.fillStyle = '#c9ffea';
      const mark = Math.round(4 + progress * 5);
      ctx.fillRect(Math.round(x) - mark, Math.round(y) - 1, mark * 2, 2);
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - mark, 2, mark * 2);
    } else {
      const progress = age / TENTACLE_LINGER;
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = '#7ce5e2';
      drawPixelRing(ctx, x, y, pattern.radius * (.35 + progress * .65), 5);
      ctx.globalAlpha = Math.min(1, (1 - progress) * 2);
      const height = Math.round(Math.sin(Math.PI * progress) * 36 + 10);
      const direction = index % 2 === 0 ? 1 : -1;
      for (let rise = 0; rise < height; rise += 4) {
        const ratio = rise / height;
        const center = Math.round(x + direction * ratio * ratio * 13);
        const halfWidth = Math.round(9 - ratio * 6);
        const top = Math.round(y - rise);
        ctx.fillStyle = '#192135';
        ctx.fillRect(center - halfWidth, top - 4, halfWidth * 2, 4);
        ctx.fillStyle = '#7458aa';
        ctx.fillRect(center - halfWidth + 2, top - 4, halfWidth * 2 - 4, 4);
        if (rise % 8 === 0) {
          ctx.fillStyle = '#81ede1';
          ctx.fillRect(center - 2, top - 3, 5, 2);
        }
      }
    }
    ctx.restore();
  }
}
