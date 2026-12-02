export function drawColossusRampart(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, active: boolean, ready: boolean) {
  const px = Math.round(x);
  const py = Math.round(y);
  for (const side of [-1, 1]) {
    const dx = px + side * (active ? 25 : 18);
    const dy = py - 18 + (active ? Math.round(Math.sin(time * 7 + side) * 2) : 0);
    ctx.fillStyle = '#58432f';
    ctx.fillRect(dx - 5, dy, 10, 11);
    ctx.fillRect(dx - 3, dy + 11, 6, 3);
    ctx.fillStyle = active ? '#e6b96d' : '#9a7958';
    ctx.fillRect(dx - 3, dy + 1, 6, 8);
    ctx.fillRect(dx - 2, dy + 9, 4, 3);
    if (ready) {
      ctx.fillStyle = '#fff0bd';
      ctx.fillRect(dx - 1, dy + 3, 2, 5);
    }
  }
}

export function drawColossusCounter(ctx: CanvasRenderingContext2D, x: number, y: number, age: number, radius: number) {
  const progress = age / .43;
  if (progress >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    const distance = radius * (.26 + progress * .74);
    ctx.fillStyle = i % 3 ? '#c28e55' : '#ffe4a3';
    ctx.fillRect(Math.round(x + Math.cos(angle) * distance), Math.round(y + Math.sin(angle) * distance), 5, 3);
  }
  ctx.restore();
}
