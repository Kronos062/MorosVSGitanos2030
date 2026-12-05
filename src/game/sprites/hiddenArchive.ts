import type { RoomBounds } from '../types';

export function drawArchiveRoom(ctx: CanvasRenderingContext2D, { x, y, w, h }: RoomBounds) {
  ctx.fillStyle = '#14141f';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#514452';
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  ctx.fillStyle = '#292737';
  ctx.fillRect(x + 13, y + 13, w - 26, h - 26);
  for (let row = 28; row < h - 36; row += 32) {
    ctx.fillStyle = '#373247';
    ctx.fillRect(x + 18, y + row, w - 36, 2);
    for (let col = row % 3 === 0 ? 44 : 26; col < w - 30; col += 62) {
      ctx.fillRect(x + col, y + row + 2, 2, 28);
    }
  }
  for (const shelfX of [x + 64, x + w - 160]) {
    for (const shelfY of [y + 60, y + h - 108]) {
      ctx.fillStyle = '#181724';
      ctx.fillRect(shelfX - 5, shelfY - 5, 106, 52);
      ctx.fillStyle = '#684a47';
      ctx.fillRect(shelfX, shelfY, 96, 42);
      ctx.fillStyle = '#352632';
      ctx.fillRect(shelfX + 5, shelfY + 5, 86, 13);
      ctx.fillRect(shelfX + 5, shelfY + 22, 86, 14);
      for (let book = 0; book < 14; book++) {
        ctx.fillStyle = ['#ba8962', '#8e6e7c', '#79988c'][book % 3];
        ctx.fillRect(shelfX + 7 + book * 6, shelfY + 7 + book % 3, 4, 8);
        ctx.fillRect(shelfX + 7 + book * 6, shelfY + 24 + book % 2, 4, 9);
      }
    }
  }
  const cx = x + w / 2, cy = y + h / 2;
  for (const [px, py] of [[cx - 117, cy - 39], [cx + 91, cy + 40], [cx + 98, cy - 59], [cx - 117, cy + 88]]) {
    ctx.fillStyle = '#1c1824';
    ctx.fillRect(px - 5, py + 4, 36, 16);
    ctx.fillStyle = '#815850';
    ctx.fillRect(px - 3, py + 6, 31, 10);
    ctx.fillStyle = '#bb916a';
    ctx.fillRect(px - 2, py + 6, 29, 2);
    ctx.fillStyle = '#624456';
    ctx.fillRect(px + 1, py + 1, 25, 7);
    ctx.fillStyle = '#c9b190';
    ctx.fillRect(px + 3, py + 2, 20, 2);
  }
  ctx.fillStyle = '#513345';
  ctx.fillRect(cx - 54, cy - 68, 108, 136);
  ctx.fillStyle = '#99715f';
  ctx.fillRect(cx - 48, cy - 62, 96, 3);
  ctx.fillRect(cx - 48, cy + 59, 96, 3);
  ctx.fillRect(cx - 48, cy - 62, 3, 124);
  ctx.fillRect(cx + 45, cy - 62, 3, 124);
  ctx.fillStyle = '#e5b985';
  for (let step = -3; step <= 3; step++) {
    const span = (4 - Math.abs(step)) * 4;
    ctx.fillRect(cx - span, cy + step * 6, span * 2, 3);
  }
}

export function drawArchiveSeam(ctx: CanvasRenderingContext2D, x: number, y: number, open: boolean) {
  const left = Math.round(x) - 13, top = Math.round(y) - 25;
  ctx.fillStyle = '#292634';
  ctx.fillRect(left, top, 27, 49);
  ctx.fillStyle = open ? '#9a715f' : '#655661';
  ctx.fillRect(left + 3, top + 3, 21, 43);
  ctx.fillStyle = open ? '#302434' : '#564857';
  ctx.fillRect(left + 6, top + 6, 15, 36);
  ctx.fillStyle = open ? '#f5cb91' : '#ac886f';
  ctx.fillRect(left + 10, top + 19, 7, 3);
  ctx.fillRect(left + 12, top + 17, 3, 7);
  if (!open) {
    ctx.fillStyle = '#b48966';
    for (const offset of [-8, 24]) {
      ctx.fillRect(left + offset, top + 3, 9, 3);
      ctx.fillRect(left + offset, top + 22, 9, 3);
      ctx.fillRect(left + offset, top + 42, 9, 3);
    }
    for (let book = 0; book < 4; book++) {
      ctx.fillStyle = book % 2 ? '#886373' : '#997857';
      ctx.fillRect(left + 5 + book * 4, top + 8, 3, 9 + book % 2);
      ctx.fillRect(left + 5 + book * 4, top + 29, 3, 10);
    }
  }
}
