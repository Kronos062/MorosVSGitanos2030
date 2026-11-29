export function drawHunterMark(ctx: CanvasRenderingContext2D, size: number, time: number) {
  const radius = Math.round(size + Math.sin(time * 8) * 2);
  for (const sideX of [-1, 1]) {
    for (const sideY of [-1, 1]) {
      const x = sideX < 0 ? -radius : radius - 6;
      const y = sideY < 0 ? -radius - 6 : radius - 12;
      ctx.fillStyle = '#263d29';
      ctx.fillRect(x - 1, y - 1, 8, 8);
      ctx.fillStyle = '#cede9d';
      ctx.fillRect(x, y + (sideY > 0 ? 4 : 0), 6, 2);
      ctx.fillRect(x + (sideX > 0 ? 4 : 0), y, 2, 6);
    }
  }
}

export function drawHunterCrest(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const px = Math.round(x);
  const py = Math.round(y - 46 + Math.sin(time * 6) * 2);
  for (const offset of [-8, 4]) {
    ctx.fillStyle = '#384b34';
    ctx.fillRect(px + offset, py, 5, 6);
    ctx.fillStyle = '#d2ed9f';
    ctx.fillRect(px + offset + 1, py + 1, 3, 3);
  }
}
