export function drawGhostFog(
  ctx: CanvasRenderingContext2D,
  player: { x: number; y: number },
  view: { x: number; y: number; w: number; h: number },
  radius: number,
  color: string,
) {
  const pixel = 16;
  const x = view.x + Math.round(player.x - view.x);
  const y = view.y + Math.round(player.y - view.y);

  ctx.save();
  ctx.fillStyle = color;
  for (const band of [{ offset: 0, opacity: 0.12 }, { offset: 48, opacity: 0.22 }, { offset: 96, opacity: 0.28 }]) {
    const steps = Math.round((radius + band.offset) / pixel);
    ctx.beginPath();
    ctx.rect(view.x, view.y, view.w, view.h);
    // Leave a clear opening whose edge follows the pixel grid.
    for (let row = -steps; row < steps; row++) {
      const halfWidth = Math.round(Math.sqrt(steps ** 2 - (row + 0.5) ** 2)) * pixel;
      ctx.rect(x - halfWidth, y + row * pixel, halfWidth * 2, pixel);
    }
    ctx.globalAlpha = band.opacity;
    ctx.fill('evenodd');
  }
  ctx.restore();
}
