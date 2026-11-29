const WING = [
  '++............',
  '+*++..........',
  '+***++........',
  '.+****++......',
  '.+*#***++.....',
  '..+*##***+....',
  '..+**##**++...',
  '...++*#***++..',
  '....+***##*++.',
  '...+*+++***+++',
  '...++...++*##+',
  '..........+++.',
];
const HORN = ['..+.', '..++', '.+**', '+**+', '+#+.', '++..'];
const colors: Record<string, string> = { '+': '#542b3a', '*': '#a6463c', '#': '#f3a668' };

const ancestralColors: Record<string, string> = { '+': '#783b35', '*': '#ef823e', '#': '#ffe698' };

function paint(ctx: CanvasRenderingContext2D, pixels: string[], x: number, y: number, flip = false, palette = colors) {
  for (const [row, line] of pixels.entries()) {
    for (let col = 0; col < line.length; col++) {
      const color = palette[line[col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + 2 * (flip ? line.length - col - 1 : col), y + 2 * row, 2, 2);
    }
  }
}

export function drawDragonWings(ctx: CanvasRenderingContext2D, x: number, y: number, now: number, ancestral = false) {
  const bob = Math.round(Math.sin(now * (ancestral ? 12 : 8)) * (ancestral ? 4 : 2));
  const palette = ancestral ? ancestralColors : colors;
  paint(ctx, WING, Math.round(x) - 42, Math.round(y) - 40 + bob, false, palette);
  paint(ctx, WING, Math.round(x) + 14, Math.round(y) - 40 + bob, true, palette);
  if (ancestral) {
    for (let i = 0; i < 8; i++) {
      const age = (now * 36 + 5 * i) % 32;
      ctx.fillStyle = i % 2 ? '#ffe698' : '#ef823e';
      ctx.fillRect(Math.round(x + (i % 2 ? -1 : 1) * (15 + age)), Math.round(y - 20 - age), 3, 3);
    }
  }
}

export function drawDragonHorns(ctx: CanvasRenderingContext2D, x: number, y: number, ancestral = false) {
  const palette = ancestral ? ancestralColors : colors;
  paint(ctx, HORN, Math.round(x) - 14, Math.round(y) - 50, true, palette);
  paint(ctx, HORN, Math.round(x) + 6, Math.round(y) - 50, false, palette);
}

export function drawAncestralBurst(ctx: CanvasRenderingContext2D, x: number, y: number, elapsed: number, radius: number) {
  const progress = elapsed / .55;
  if (progress >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16;
    const distance = radius * (.18 + progress * .82) - (i % 2) * 5;
    const dx = Math.round(x + Math.cos(angle) * distance);
    const dy = Math.round(y + Math.sin(angle) * distance);
    ctx.fillStyle = i % 2 ? '#ff9252' : '#ffe698';
    ctx.fillRect(dx, dy, 5, 4);
  }
  ctx.restore();
}
