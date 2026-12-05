const AURA = {
  blue: { shadow: '#294468', aura: '#315782', cover: '#356a94', edge: '#90cef0', light: '#b8e4f3', fleck: '#619dda', star: '#bceeff' },
  violet: { shadow: '#432c5c', aura: '#614286', cover: '#583773', edge: '#c995ee', light: '#ecd2fb', fleck: '#9e70d4', star: '#e8baff' },
} as const;

export function drawChronicleAltar(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, theme: keyof typeof AURA = 'blue') {
  const colors = AURA[theme];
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
  rect(colors.cover, -7, -16, 14, 1);
  if (theme === 'violet') {
    rect('#4e3658', -6, -10, 12, 12);
    rect('#c7a2db', -1, -8, 2, 7);
    rect('#c7a2db', -3, -6, 6, 3);
  }

  const float = Math.round(Math.sin(time * 3.2) * 2);
  for (let row = -5; row <= 5; row++) {
    const half = 13 - Math.floor(row * row / 4);
    rect(row % 2 ? colors.aura : colors.shadow, -half, -26 + float + row * 2, half * 2 + 1, 2);
  }
  rect('#142840', -10, -28 + float, 20, 11);
  rect(colors.cover, -9, -27 + float, 18, 9);
  rect('#e2c89d', -8, -27 + float, 7, 7);
  rect('#f1ddb3', 1, -27 + float, 7, 7);
  rect(colors.edge, -8, -28 + float, 7, 1);
  rect(colors.light, 1, -28 + float, 7, 1);
  rect('#876e60', -7, -25 + float, 5, 1);
  rect('#917360', 2, -24 + float, 5, 1);
  rect('#99816b', -7, -23 + float, 4, 1);
  rect('#99816b', 2, -22 + float, 4, 1);
  rect(colors.fleck, -1, -25 + float, 2, 7);
  rect(colors.light, -1, -25 + float, 2, 2);

  for (let i = 0; i < 10; i++) {
    const drift = (time * .62 + i / 10) % 1;
    const phase = i * 2.4 + time * .9;
    rect(i % 3 === 0 ? colors.star : colors.fleck, Math.cos(phase) * (12 + 5 * drift),
      -18 + float - 21 * drift + Math.sin(phase) * 3, i % 3 === 0 ? 2 : 1, 1);
  }
}
