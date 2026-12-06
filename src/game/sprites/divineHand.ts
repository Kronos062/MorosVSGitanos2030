const REACH = 19;
const HAND_Y = -3;

export function divineHandOrigin(x: number, y: number, angle: number) {
  return { x: x + Math.cos(angle) * REACH, y: y + HAND_Y + Math.sin(angle) * REACH };
}

export function drawDivineHand(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, alpha = 1) {
  const end = divineHandOrigin(x, y, angle);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  ctx.save();
  ctx.globalAlpha *= alpha;
  const pixel = (along: number, across: number, size: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(end.x + dx * along - dy * across - size / 2),
      Math.round(end.y + dy * along + dx * across - size / 2),
      size, size,
    );
  };

  pixel(-7, 0, 7, '#21102f');
  pixel(-5, 0, 6, '#7732a4');
  pixel(-3, 0, 7, '#311842');
  pixel(-2, 0, 5, '#ab5ae1');
  pixel(0, -2, 3, '#d18ffa');
  pixel(1, 0, 3, '#f0ceff');
  pixel(0, 2, 2, '#c779f5');
  ctx.restore();
}
