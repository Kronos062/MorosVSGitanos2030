const TAU = Math.PI * 2;

export function drawVoidRift(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, ancestral = false, echo = false) {
  const px = Math.round(x);
  const py = Math.round(y) - 8;
  const height = ancestral ? (echo ? 7 : 16) : 11;
  const halfWidth = ancestral ? (echo ? 5 : 11) : 7;
  for (let row = -height; row <= height; row++) {
    const width = Math.round(halfWidth * Math.sqrt(1 - (row / height) ** 2));
    ctx.fillStyle = ancestral ? '#4f3486' : '#352747';
    ctx.fillRect(px - width * 2, py + row * 2, width * 4 + 2, 2);
    if (width < 2) continue;
    ctx.fillStyle = ancestral ? '#150d2d' : '#181323';
    ctx.fillRect(px - width * 2 + 3, py + row * 2, width * 4 - 4, 2);
    const highlight = (row + Math.floor(time * 11)) % 5 === 0;
    ctx.fillStyle = ancestral ? (highlight ? '#ead4ff' : '#ae82f6') : (highlight ? '#d4b8f5' : '#9671c7');
    ctx.fillRect(px - width * 2, py + row * 2, 2, 2);
    ctx.fillRect(px + width * 2, py + row * 2, 2, 2);
  }
  if (ancestral) {
    for (let i = 0; i < 9; i++) {
      const angle = time * -3.3 + i * TAU / 9;
      const dx = Math.round(Math.cos(angle) * (halfWidth * 3 + (i % 2) * 5));
      const dy = Math.round(Math.sin(angle) * height * 1.75);
      ctx.fillStyle = i % 3 === 0 ? '#ead4ff' : '#7855cf';
      ctx.fillRect(px + dx, py + dy, 3, 3);
    }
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

export function drawVoidMantle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, ancestral = false) {
  for (const side of [-1, 1]) {
    const px = Math.round(x + side * 21);
    const py = Math.round(y - 27 + Math.sin(time * 6 + side) * 3);
    ctx.fillStyle = '#2c213f';
    ctx.fillRect(px - 3, py + 2, 6, 17);
    ctx.fillRect(px - 1, py, 2, 21);
    ctx.fillStyle = ancestral ? '#8c5dde' : '#755a9b';
    ctx.fillRect(px - 1, py + 3, 2, 11);
    ctx.fillStyle = '#c8aaee';
    ctx.fillRect(px, py + 3, 2, 4);
  }
  if (ancestral) {
    for (let i = 0; i < 6; i++) {
      const angle = time * 3.8 + i * TAU / 6;
      const px = Math.round(x + Math.cos(angle) * 26);
      const py = Math.round(y - 24 + Math.sin(angle) * 12);
      ctx.fillStyle = '#6c49bd';
      ctx.fillRect(px - 2, py - 2, 5, 5);
      ctx.fillStyle = '#dbc2ff';
      ctx.fillRect(px - 1, py - 2, 2, 4);
    }
  }
}
