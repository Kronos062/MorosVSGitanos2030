export const SECRET_THRESHOLD_ART = {
  archive: { stone: '#493643', trim: '#b28a67', marks: ['##.###.##', '#########', '##.....##'] },
  minute: { stone: '#293f47', trim: '#abc0a5', marks: ['#.#.#.#.#', '#########', '#.#.#.#.#'] },
  garden: { stone: '#2b4941', trim: '#aabc7f', marks: ['#.......#', '.##...##.', '...###...'] },
  forge: { stone: '#45302b', trim: '#e59654', marks: ['.##...##.', '##.....##', '#.#.#.#.#'] },
  echo: { stone: '#3d304d', trim: '#bfa5e1', marks: ['.#..#..#.', '###.###.#', '.#..#..#.'] },
  sunken: { stone: '#234249', trim: '#75c9b8', marks: ['##...##..', '..###..##', '##..##...'] },
  void: { stone: '#37254e', trim: '#b676de', marks: ['#......##', '.##..##..', '...##....'] },
  lighthouse: { stone: '#494339', trim: '#f0d483', marks: ['#...#...#', '.#..#..#.', '..#####..'] },
  abyss: { stone: '#241a35', trim: '#cf93fa', marks: ['....#....', '.#..#..#.', '.#######.'] },
} as const;

export type SecretGateKind = keyof typeof SECRET_THRESHOLD_ART;

export function drawSecretThreshold(ctx: CanvasRenderingContext2D, kind: SecretGateKind, x: number, y: number) {
  const { stone, trim, marks } = SECRET_THRESHOLD_ART[kind];
  ctx.fillStyle = '#211b27';
  ctx.fillRect(x - 35, y + 23, 70, 19);
  ctx.fillStyle = stone;
  ctx.fillRect(x - 33, y + 23, 66, 15);
  ctx.fillRect(x - 32, y - 25, 4, 48);
  ctx.fillRect(x + 28, y - 25, 4, 48);
  ctx.fillStyle = trim;
  ctx.fillRect(x - 32, y + 23, 64, 2);
  ctx.fillRect(x - 33, y - 28, 6, 3);
  ctx.fillRect(x + 27, y - 28, 6, 3);
  marks.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      if (row[j] === '#') ctx.fillRect(x - 23 + j * 5, y + 27 + i * 3, 4, 2);
    }
  });
}

export function drawSecretDust(ctx: CanvasRenderingContext2D, kind: SecretGateKind, x: number, y: number, elapsed: number) {
  if (elapsed < 0 || elapsed > .58) return;
  const progress = elapsed / .58;
  const { stone, trim } = SECRET_THRESHOLD_ART[kind];
  ctx.save();
  ctx.globalAlpha *= 1 - progress;
  for (let i = 0; i < 13; i++) {
    const side = i % 2 ? 1 : -1;
    const dx = side * (11 + i % 7 * 4 + progress * (15 + i % 4 * 5));
    const dy = (i % 5) * 5 + progress * 18 - Math.sin(progress * Math.PI) * (8 + i % 6 * 5);
    ctx.fillStyle = i % 3 ? stone : trim;
    ctx.fillRect(Math.round(x + dx), Math.round(y + dy - 14), 2 + i % 3, 2 + i % 2);
  }
  ctx.restore();
}
