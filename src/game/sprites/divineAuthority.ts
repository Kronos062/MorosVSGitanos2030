import { DIVINE_AUTHORITY } from '../../content/kronos';

export function drawDivineAuthority(ctx: CanvasRenderingContext2D, x: number, y: number, elapsed: number, reduced: boolean) {
  const released = elapsed >= DIVINE_AUTHORITY.suspension;
  const wave = Math.min(1, Math.max(0, (elapsed - DIVINE_AUTHORITY.suspension) / DIVINE_AUTHORITY.fade));
  const radius = released && !reduced ? 42 + Math.round((DIVINE_AUTHORITY.radius - 42) * wave) : DIVINE_AUTHORITY.radius;
  ctx.save();
  ctx.globalAlpha *= released ? 1 - wave : .62;
  ctx.fillStyle = released ? '#e5c4ff' : '#9256d0';
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16;
    ctx.fillRect(Math.round(x + Math.cos(angle) * radius) - 2, Math.round(y + Math.sin(angle) * radius) - 2, 4, 4);
  }
  const spread = released ? 10 : reduced ? 8 : 4 + Math.floor(elapsed * 12);
  for (let i = -4; i <= 4; i++) {
    const px = Math.round(x) + i * 7;
    const py = Math.round(y) + Math.abs(i % 3) * spread - spread;
    ctx.fillStyle = '#21142f';
    ctx.fillRect(px - 1, py - 4, 9, 8);
    ctx.fillStyle = '#b67aff';
    ctx.fillRect(px, py - 1, 7, 2);
  }
  ctx.restore();
}

export function drawAuthorityGesture(ctx: CanvasRenderingContext2D, x: number, y: number, facingX: number) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facingX < 0 ? 1 : -1, 1);
  ctx.fillStyle = '#241435';
  ctx.fillRect(6, -8, 10, 7);
  ctx.fillRect(12, -16, 6, 12);
  ctx.fillStyle = '#8b46c7';
  ctx.fillRect(8, -7, 7, 4);
  ctx.fillRect(13, -15, 4, 9);
  ctx.fillStyle = '#d7afaa';
  ctx.fillRect(13, -19, 4, 5);
  ctx.fillStyle = '#e5c4ff';
  ctx.fillRect(13, -24, 3, 3);
  ctx.restore();
}

export function drawAuthorityShackles(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  for (const side of [-1, 1]) {
    const edge = Math.round(x + side * (size + 5));
    const foot = Math.round(y - 3);
    ctx.fillStyle = '#553083';
    ctx.fillRect(edge - 2, foot - 16, 5, 16);
    ctx.fillStyle = '#e5c4ff';
    ctx.fillRect(edge - 1, foot - 16, 3, 5);
    ctx.fillRect(edge - 1, foot - 4, 3, 4);
  }
}
