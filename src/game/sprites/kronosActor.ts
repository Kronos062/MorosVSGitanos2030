import { drawEventNpcFigure } from './eventNpcs';
import type { ActorDrawOptions } from './types';

const poses = new WeakMap<object, { x: number; y: number; hp: number; stepUntil: number; hurtUntil: number }>();

export function drawKronosActor(ctx: CanvasRenderingContext2D, actor: object, x: number, y: number, pose: ActorDrawOptions) {
  const trackX = pose.trackX ?? x, trackY = pose.trackY ?? y;
  const last = poses.get(actor);
  const stepUntil = last && (last.x !== trackX || last.y !== trackY) ? pose.now + .13 : last?.stepUntil ?? 0;
  const hurtUntil = last && pose.hp < last.hp ? pose.now + .16 : last?.hurtUntil ?? 0;
  poses.set(actor, { x: trackX, y: trackY, hp: pose.hp, stepUntil, hurtUntil });
  const feet = y + (pose.footOffset ?? 14);
  const bob = pose.now < stepUntil ? Math.round(Math.sin(pose.now * 19) * 2) : 0;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feet));
  ctx.globalAlpha *= pose.alpha ?? 1;
  ctx.fillStyle = '#251539';
  ctx.fillRect(-15, -3, 30, 5);
  ctx.fillRect(-11, 2, 22, 3);
  for (let i = 0; i < 10; i++) {
    const life = (pose.now * .8 + i / 10) % 1;
    const angle = pose.now * 1.8 + i * 2.4;
    ctx.fillStyle = i % 2 ? '#522d78' : '#a66de1';
    ctx.fillRect(Math.round(Math.cos(angle) * (12 + life * 6)), Math.round(Math.sin(angle) * 4 - life * 32), 2, 2);
  }
  ctx.scale(pose.faceX < 0 ? -1 : 1, 1);
  if (pose.dead) {
    ctx.scale(1.2, .28);
    ctx.globalAlpha *= .7;
  } else if (pose.rolling) {
    ctx.rotate(.55);
    ctx.scale(1.15, .66);
  } else if (pose.now < hurtUntil || pose.flash) {
    ctx.translate(-2, 0);
    ctx.globalAlpha *= .62;
  }
  drawEventNpcFigure(ctx, 'merchant_bot', 0, bob, 45);
  ctx.restore();
}
