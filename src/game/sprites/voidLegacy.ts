const TAU = Math.PI * 2;

export function drawVoidRift(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const px = Math.round(x);
  const py = Math.round(y) - 8;
  for (let row = -11; row <= 11; row++) {
    const width = Math.round(7 * Math.sqrt(1 - (row / 11) ** 2));
    ctx.fillStyle = '#352747';
    ctx.fillRect(px - width * 2, py + row * 2, width * 4 + 2, 2);
    if (width < 2) continue;
    ctx.fillStyle = '#181323';
    ctx.fillRect(px - width * 2 + 3, py + row * 2, width * 4 - 4, 2);
    ctx.fillStyle = (row + Math.floor(time * 11)) % 5 === 0 ? '#d4b8f5' : '#9671c7';
    ctx.fillRect(px - width * 2, py + row * 2, 2, 2);
    ctx.fillRect(px + width * 2, py + row * 2, 2, 2);
  }
}

export function drawVoidWave(ctx: CanvasRenderingContext2D, x: number, y: number, age: number) {
  if (age >= .4) return;
  const radius = 15 + age * 123;
  ctx.save();
  ctx.globalAlpha = 1 - age / .4;
  for (let i = 0; i < 28; i++) {
    const angle = i * TAU / 28;
    const px = Math.round(x + Math.cos(angle) * radius);
    const py = Math.round(y + Math.sin(angle) * radius * .72);
    ctx.fillStyle = i % 3 ? '#5b4378' : '#b49aee';
    ctx.fillRect(px, py, 4, 3);
  }
  ctx.restore();
}

export function drawVoidMantle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  for (const side of [-1, 1]) {
    const px = Math.round(x + side * 21);
    const py = Math.round(y - 27 + Math.sin(time * 6 + side) * 3);
    ctx.fillStyle = '#2c213f';
    ctx.fillRect(px - 3, py + 2, 6, 17);
    ctx.fillRect(px - 1, py, 2, 21);
    ctx.fillStyle = '#755a9b';
    ctx.fillRect(px - 1, py + 3, 2, 11);
    ctx.fillStyle = '#c8aaee';
    ctx.fillRect(px, py + 3, 2, 4);
  }
}
