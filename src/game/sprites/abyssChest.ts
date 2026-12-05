const SEAL_SECONDS = .55;

export function drawAbyssChestSeal(ctx: CanvasRenderingContext2D, chestX: number, chestY: number, age: number) {
  if (age < 0 || age >= SEAL_SECONDS) return;
  const progress = age / SEAL_SECONDS;
  const frame = Math.floor(progress * 12);
  const x = Math.round(chestX);
  const y = Math.round(chestY + 9);
  const reach = 20 + frame;

  ctx.save();
  ctx.globalAlpha *= 1 - progress;
  for (const side of [-1, 1]) {
    const edge = x + side * reach;
    ctx.fillStyle = '#382157';
    ctx.fillRect(edge - 2, y - 10, 4, 17);
    ctx.fillRect(edge - 5, y + 6, 10, 3);
    ctx.fillStyle = '#ac72ea';
    ctx.fillRect(edge - 1, y - 8, 2, 13);
    ctx.fillRect(edge - 4, y + 6, 8, 2);

    for (let fragment = 0; fragment < 3; fragment++) {
      const dx = (5 + fragment * 6 + frame) * side;
      const dy = 18 + fragment * 4 + frame * (2 + fragment);
      ctx.fillStyle = fragment === 0 ? '#e5c4ff' : '#9a56d6';
      ctx.fillRect(x + dx, y - dy, 2, fragment === 0 ? 4 : 3);
    }
  }
  ctx.restore();
}
