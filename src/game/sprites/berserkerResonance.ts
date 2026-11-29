export function drawBerserkerFury(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, raging: boolean) {
  const px = Math.round(x);
  const py = Math.round(y);
  for (const side of [-1, 1]) {
    const edge = px + side * 19;
    ctx.fillStyle = '#563035';
    ctx.fillRect(edge - 4, py - 15, 8, 12);
    ctx.fillRect(edge - 2, py - 18, 4, 6);
    ctx.fillStyle = raging ? '#ffe5a8' : '#dc835c';
    ctx.fillRect(edge - 2, py - 14, 4, 8);
    ctx.fillRect(edge - 1, py - 17, 2, 3);
  }
  if (!raging) return;
  for (let i = 0; i < 10; i++) {
    const rise = Math.floor((time * 39 + i * 7) % 32);
    const offset = (i % 2 ? 1 : -1) * (23 + (i % 3) * 4);
    ctx.fillStyle = i % 3 ? '#e27551' : '#ffe5a8';
    ctx.fillRect(px + offset, py + 12 - rise, 3, 4);
  }
}
