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

function paint(ctx: CanvasRenderingContext2D, pixels: string[], x: number, y: number, flip = false) {
  for (const [row, line] of pixels.entries()) {
    for (let col = 0; col < line.length; col++) {
      const color = colors[line[col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + 2 * (flip ? line.length - col - 1 : col), y + 2 * row, 2, 2);
    }
  }
}

export function drawDragonWings(ctx: CanvasRenderingContext2D, x: number, y: number, now: number) {
  const bob = Math.round(Math.sin(now * 8) * 2);
  paint(ctx, WING, Math.round(x) - 42, Math.round(y) - 40 + bob);
  paint(ctx, WING, Math.round(x) + 14, Math.round(y) - 40 + bob, true);
}

export function drawDragonHorns(ctx: CanvasRenderingContext2D, x: number, y: number) {
  paint(ctx, HORN, Math.round(x) - 14, Math.round(y) - 50, true);
  paint(ctx, HORN, Math.round(x) + 6, Math.round(y) - 50);
}
