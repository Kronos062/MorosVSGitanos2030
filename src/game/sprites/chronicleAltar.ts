export function drawChronicleAltar(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const rect = (color: string, dx: number, dy: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h);
  };
  rect('#233036', -12, -2, 24, 9);
  rect('#3b2b26', -9, -13, 18, 17);
  rect('#715039', -6, -11, 12, 14);
  rect('#b08454', -3, -8, 6, 8);
  rect('#a17a51', -12, -15, 24, 4);
  rect('#b79562', -10, -15, 20, 1);
  rect('#426985', -7, -16, 14, 1);

  const float = Math.round(Math.sin(time * 3.2) * 2);
  for (let row = -5; row <= 5; row++) {
    const half = 13 - Math.floor(row * row / 4);
    rect(row % 2 ? '#315782' : '#294468', -half, -26 + float + row * 2, half * 2 + 1, 2);
  }
  rect('#142840', -10, -28 + float, 20, 11);
  rect('#356a94', -9, -27 + float, 18, 9);
  rect('#e2c89d', -8, -27 + float, 7, 7);
  rect('#f1ddb3', 1, -27 + float, 7, 7);
  rect('#90cef0', -8, -28 + float, 7, 1);
  rect('#b8e4f3', 1, -28 + float, 7, 1);
  rect('#876e60', -7, -25 + float, 5, 1);
  rect('#917360', 2, -24 + float, 5, 1);
  rect('#99816b', -7, -23 + float, 4, 1);
  rect('#99816b', 2, -22 + float, 4, 1);
  rect('#72bde8', -1, -25 + float, 2, 7);
  rect('#aee5ff', -1, -25 + float, 2, 2);

  for (let i = 0; i < 10; i++) {
    const drift = (time * .62 + i / 10) % 1;
    const phase = i * 2.4 + time * .9;
    rect(i % 3 === 0 ? '#bceeff' : '#619dda', Math.cos(phase) * (12 + 5 * drift),
      -18 + float - 21 * drift + Math.sin(phase) * 3, i % 3 === 0 ? 2 : 1, 1);
  }
}
